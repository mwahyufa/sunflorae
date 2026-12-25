import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import * as Dialog from "@radix-ui/react-dialog";
import { Camera, Film, ImagePlus, LockKeyhole, X, ExternalLink, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsEditor } from "@/hooks/use-editor";
import { supabase } from "@/integrations/supabase/client";
import { getGallery } from "@/lib/gallery.functions";
import { uploadGalleryFile } from "@/lib/gallery-upload";
import { formatGallerySize, type GalleryItem } from "@/lib/gallery";
import { Butterfly } from "./butterfly";
import { PaperNote } from "./journal";

export function GalleryPage() {
  const isEditor = useIsEditor();
  const read = useServerFn(getGallery);
  const queryClient = useQueryClient();
  const [active, setActive] = useState<GalleryItem | null>(null);
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState("");
  const [dragging, setDragging] = useState(false);
  const [caption, setCaption] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const controller = useRef<AbortController | null>(null);
  const gallery = useInfiniteQuery({
    queryKey: ["private-gallery"],
    queryFn: ({ pageParam }) => read({ data: { cursor: pageParam } }),
    initialPageParam: null as { created_at: string; id: string } | null,
    getNextPageParam: (last) => last.next ?? undefined,
    enabled: isEditor,
    staleTime: 10 * 60 * 1000,
    gcTime: 0,
  });
  useEffect(() => {
    if (!isEditor) {
      setActive(null);
      queryClient.removeQueries({ queryKey: ["private-gallery"] });
    }
  }, [isEditor, queryClient]);
  useEffect(() => () => controller.current?.abort(), []);
  const uploads = useMutation({
    mutationFn: async (files: File[]) => {
      controller.current = new AbortController();
      const signal = controller.current.signal;
      let saved = 0;
      const errors: string[] = [];
      for (const [index, file] of files.entries()) {
        if (signal.aborted) break;
        setCurrent(`${index + 1} of ${files.length} · ${file.name}`);
        setProgress(0);
        try {
          await uploadGalleryFile(file, setProgress, signal);
          saved++;
          await queryClient.invalidateQueries({ queryKey: ["private-gallery"] });
        } catch (error) {
          errors.push(
            `${file.name}: ${error instanceof Error ? error.message : "Please try again."}`,
          );
        }
      }
      controller.current = null;
      setCurrent("");
      setStatus(
        `${saved} ${saved === 1 ? "original" : "originals"} saved privately.${signal.aborted ? " Upload stopped." : ""}${errors.length ? ` ${errors.join(" ")}` : ""}`,
      );
    },
    onError: () => setStatus("Your uploads could not finish. Please try again."),
  });
  const saveCaption = useMutation({
    mutationFn: async () => {
      if (!active) return;
      const result = await supabase
        .from("gallery_items")
        .update({ caption: caption.trim() })
        .eq("id", active.id)
        .select("id")
        .single();
      if (result.error) throw new Error("Your caption could not be saved.");
      setActive({ ...active, caption: caption.trim() });
    },
    onSuccess: async () => {
      setStatus("Caption saved.");
      await queryClient.invalidateQueries({ queryKey: ["private-gallery"] });
    },
    onError: () => setStatus("Your caption could not be saved. Please try again."),
  });
  const remove = useMutation({
    mutationFn: async (item: GalleryItem) => {
      const file = await supabase.storage.from("rae-gallery").remove([item.storage_path]);
      if (file.error) throw new Error("The original could not be removed.");
      const row = await supabase
        .from("gallery_items")
        .delete()
        .eq("id", item.id)
        .select("id")
        .single();
      if (row.error)
        throw new Error(
          "The original was removed, but its gallery entry remains. Please retry removal.",
        );
    },
    onSuccess: async () => {
      setActive(null);
      setStatus("The original was removed from your gallery.");
      await queryClient.invalidateQueries({ queryKey: ["private-gallery"] });
    },
    onError: (error) => setStatus(error.message),
  });
  const items = gallery.data?.pages.flatMap((page) => page.items) ?? [];
  function choose(files: File[]) {
    if (!isEditor || uploads.isPending || !files.length) return;
    setStatus("");
    uploads.mutate(files);
  }
  return (
    <main className="chapter-page gallery-page">
      <div className="chapter-heading">
        <span className="eyebrow">A PRIVATE LITTLE COLLECTION</span>
        <h1>Her gallery</h1>
        <p>Photographs, little films, and all the beauty you want to keep.</p>
        <div className="heading-ornament">
          <span />
          <Butterfly className="heading-butterfly" />
          <span />
        </div>
      </div>
      <div className="chapter-content">
        {!isEditor ? (
          <PaperNote className="gallery-locked">
            <LockKeyhole size={28} strokeWidth={1} />
            <h2 className="handwriting">Just for your eyes.</h2>
            <p>
              Her photos and videos are private. Sign in with your editor account to open this
              collection.
            </p>
            <Button variant="paper" asChild>
              <Link to="/admin">Go to the private desk</Link>
            </Button>
          </PaperNote>
        ) : (
          <>
            <div className="gallery-topline">
              <span>
                <LockKeyhole size={15} /> Only you can view this collection
              </span>
              <Link to="/admin">Back to your desk</Link>
            </div>
            <section
              className={`gallery-upload ${dragging ? "gallery-dragging" : ""}`}
              aria-label="Upload originals"
              onDragOver={(event) => {
                event.preventDefault();
                if (!uploads.isPending) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                choose(Array.from(event.dataTransfer.files));
              }}
            >
              <ImagePlus size={32} strokeWidth={1} />
              <h2 className="handwriting">A little space for all of her.</h2>
              <p>Drop photos and videos here, or choose several at once.</p>
              <Button
                variant="paper"
                disabled={uploads.isPending}
                onClick={() => input.current?.click()}
              >
                <ImagePlus size={16} />
                Choose photos & videos
              </Button>
              <input
                ref={input}
                type="file"
                multiple
                accept="image/*,video/*,.heic,.heif,.mov,.mkv,.avi,.m4v,.tif,.tiff"
                aria-label="Photos and videos"
                className="gallery-file-input"
                disabled={uploads.isPending}
                onChange={(event) => {
                  choose(Array.from(event.target.files ?? []));
                  event.target.value = "";
                }}
              />
              <p className="gallery-upload-note">
                Any dimensions or resolution · Originals kept unchanged · Up to 2 GB per file
              </p>
              <p className="gallery-upload-note">
                JPG, PNG, WebP, GIF, AVIF, HEIC, HEIF, TIFF, BMP, MP4, MOV, WebM, M4V, AVI, MKV,
                MPEG & 3GP. Some formats need your device’s own viewer.
              </p>
              {uploads.isPending && (
                <div className="gallery-progress">
                  <span>{current}</span>
                  <progress value={progress} max={100} />
                  <span>{progress}% · Keep this page open</span>
                  <Button variant="ink" onClick={() => controller.current?.abort()}>
                    Stop uploading
                  </Button>
                </div>
              )}
            </section>
            <p className="gallery-status" role="status">
              {status}
            </p>
            <div className="gallery-section-title">
              <h2 className="handwriting">Kept with care</h2>
              <span className="eyebrow">
                {items.length}
                {gallery.hasNextPage ? "+" : ""} ORIGINALS
              </span>
            </div>
            {gallery.isPending ? (
              <p>Opening your collection…</p>
            ) : gallery.isError ? (
              <div>
                <p>Your collection could not be opened.</p>
                <Button variant="ink" onClick={() => void gallery.refetch()}>
                  Try again
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="gallery-empty">
                <Camera size={36} strokeWidth={1} />
                <p className="handwriting">Her first little frame belongs here.</p>
                <p>Upload your own photographs and videos. Nothing is added for you.</p>
              </div>
            ) : (
              <div className="gallery-grid">
                {items.map((item, index) => (
                  <Button
                    variant="tool"
                    className="gallery-card"
                    key={item.id}
                    onClick={() => {
                      setActive(item);
                      setCaption(item.caption);
                      setStatus("");
                    }}
                  >
                    <div className="gallery-card-media">
                      <GalleryMedia item={item} first={index === 0} />
                      {item.mime_type.startsWith("video/") && (
                        <span className="gallery-video-tag">
                          <Film size={13} /> VIDEO
                        </span>
                      )}
                    </div>
                    <span className="handwriting gallery-card-caption">
                      {item.caption || item.filename}
                    </span>
                    <span className="gallery-card-meta">
                      {formatGallerySize(item.byte_size)} · Original
                    </span>
                  </Button>
                ))}
              </div>
            )}
            {gallery.hasNextPage && (
              <Button
                variant="paper"
                disabled={gallery.isFetchingNextPage}
                onClick={() => void gallery.fetchNextPage()}
              >
                {gallery.isFetchingNextPage ? "Opening more…" : "Show more originals"}
              </Button>
            )}
          </>
        )}
        <Dialog.Root
          open={isEditor && active !== null}
          onOpenChange={(open) => {
            if (!open) setActive(null);
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="lightbox-overlay" />
            <Dialog.Content className="gallery-lightbox">
              <Dialog.Title className="handwriting">
                {active?.caption || active?.filename}
              </Dialog.Title>
              <Dialog.Description>
                Your private original, kept at its uploaded quality.
              </Dialog.Description>
              {active && (
                <>
                  <div className="gallery-full-media">
                    <GalleryMedia key={active.id} item={active} full />
                  </div>
                  <p className="gallery-card-meta">
                    {active.filename} · {formatGallerySize(active.byte_size)}
                  </p>
                  {active.url && (
                    <a
                      className="gallery-original-link"
                      href={active.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={15} />
                      Open original in a new tab
                    </a>
                  )}
                  <label className="gallery-caption-label">
                    A little caption (optional)
                    <textarea
                      value={caption}
                      maxLength={1000}
                      onChange={(event) => setCaption(event.target.value)}
                    />
                  </label>
                  <div className="gallery-detail-actions">
                    <Button
                      variant="paper"
                      disabled={saveCaption.isPending || remove.isPending}
                      onClick={() => saveCaption.mutate()}
                    >
                      Save caption
                    </Button>
                    <Button
                      variant="ink"
                      disabled={remove.isPending || saveCaption.isPending}
                      onClick={() => {
                        if (window.confirm("Remove this original permanently from your gallery?"))
                          remove.mutate(active);
                      }}
                    >
                      <Trash2 size={15} />
                      Remove original
                    </Button>
                  </div>
                  <p role="status">{status}</p>
                </>
              )}
              <Dialog.Close asChild>
                <Button
                  variant="tool"
                  size="icon"
                  className="lightbox-close"
                  aria-label="Close gallery item"
                >
                  <X />
                </Button>
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </main>
  );
}
function GalleryMedia({
  item,
  full = false,
  first = false,
}: {
  item: GalleryItem;
  full?: boolean;
  first?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const video = item.mime_type.startsWith("video/");
  if (!item.url || failed)
    return (
      <div className="gallery-media-fallback">
        {video ? <Film size={32} strokeWidth={1} /> : <Camera size={32} strokeWidth={1} />}
        <span>
          {full
            ? "This format needs your device’s viewer. Open the original below."
            : video
              ? "A little film"
              : "Original photograph"}
        </span>
      </div>
    );
  if (video && !full)
    return (
      <div className="gallery-media-fallback">
        <Film size={36} strokeWidth={1} />
        <span className="handwriting">a little moment in motion</span>
      </div>
    );
  if (video)
    return (
      <video src={item.url} controls playsInline preload="none" onError={() => setFailed(true)}>
        Your device cannot play this video. Open the original below.
      </video>
    );
  return (
    <img
      src={item.url}
      alt={item.caption || item.filename}
      {...(first ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      onError={() => setFailed(true)}
    />
  );
}
