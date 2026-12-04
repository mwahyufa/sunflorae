import { Heart, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Envelope({
  name = "Rae",
  opening = false,
  small = false,
}: {
  name?: string;
  opening?: boolean;
  small?: boolean;
}) {
  return (
    <div
      className={`vintage-envelope ${opening ? "envelope-opening" : ""} ${small ? "small-envelope" : ""}`}
      aria-hidden="true"
    >
      <div className="envelope-letter">
        <span>Dear {name},</span>
        <p>
          A little something,
          <br />
          made with care.
        </p>
      </div>
      <div className="envelope-back" />
      <div className="envelope-front" />
      <div className="envelope-flap" />
      <div className="envelope-address">
        For {name}
        <span>with a little thought & a lot of care</span>
      </div>
      <div className="postage-stamp">
        <span>JUST FOR YOU</span>
        <Heart size={22} />
        <span>WITH WARMTH</span>
      </div>
      <div className="wax-seal">
        <Heart size={24} strokeWidth={1} />
      </div>
    </div>
  );
}
export function TurnPage({
  children = "Let’s turn the pages",
  onClick,
}: {
  children?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Button variant="paper" onClick={onClick}>
      {children}
      <ArrowRight size={17} />
    </Button>
  );
}
