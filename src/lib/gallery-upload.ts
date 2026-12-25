import { supabase } from "@/integrations/supabase/client";
import { galleryMime, galleryPath, validateGalleryFile } from "./gallery";

/** Original bytes go directly to private Cloud storage, never through the app server. */
export async function uploadGalleryFile(
  file: File,
  onProgress: (value: number) => void,
  signal: AbortSignal,
) {
  const invalid = validateGalleryFile(file);
  if (invalid) throw new Error(invalid);
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Please sign in at your private desk first.");
  const id = crypto.randomUUID();
  const path = galleryPath(session.user.id, id);
  const mime = galleryMime(file)!;
  try {
    if (signal.aborted) throw new Error("Upload cancelled.");
    if (file.size <= 6 * 1024 * 1024) {
      const result = await supabase.storage
        .from("rae-gallery")
        .upload(path, file, { contentType: mime, upsert: false });
      if (result.error) throw new Error("The upload failed. Please try this file again.");
    } else {
      const { Upload } = await import("tus-js-client");
      await new Promise<void>((resolve, reject) => {
        const upload = new Upload(file, {
          endpoint: `${import.meta.env["VITE_SUPABASE_URL"]}/storage/v1/upload/resumable`,
          headers: {
            authorization: `Bearer ${session.access_token}`,
            apikey: import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"],
            "x-upsert": "false",
          },
          retryDelays: [0, 3000, 5000, 10000, 20000],
          chunkSize: 6 * 1024 * 1024,
          uploadDataDuringCreation: true,
          storeFingerprintForResuming: false,
          metadata: {
            bucketName: "rae-gallery",
            objectName: path,
            contentType: mime,
            cacheControl: "3600",
          },
          onProgress: (uploaded, total) => onProgress(Math.round((uploaded / total) * 100)),
          onError: () => {
            signal.removeEventListener("abort", cancel);
            reject(new Error("The upload failed. Please try this file again."));
          },
          onSuccess: () => {
            signal.removeEventListener("abort", cancel);
            resolve();
          },
        });
        const cancel = () => {
          void upload.abort().catch(() => undefined);
          reject(new Error("Upload cancelled."));
        };
        signal.addEventListener("abort", cancel, { once: true });
        if (signal.aborted) cancel();
        else upload.start();
      });
    }
    if (signal.aborted) throw new Error("Upload cancelled.");
    const result = await supabase
      .from("gallery_items")
      .insert({
        id,
        owner_id: session.user.id,
        storage_path: path,
        filename: file.name.slice(0, 255),
        mime_type: mime,
        byte_size: file.size,
      })
      .select("id")
      .single();
    if (result.error || !result.data)
      throw new Error("The file could not be saved in your gallery. Please try again.");
    onProgress(100);
    return id;
  } catch (error) {
    const cleanup = await supabase.storage.from("rae-gallery").remove([path]);
    if (cleanup.error)
      throw new Error(
        "The upload did not finish. Its private file could not be cleaned up; please retry when your connection returns.",
      );
    throw error;
  }
}
