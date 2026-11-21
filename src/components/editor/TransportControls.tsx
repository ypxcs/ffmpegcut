import ArrowLeftToLine from "lucide-solid/icons/arrow-left-to-line";
import ArrowRightToLine from "lucide-solid/icons/arrow-right-to-line";
import ChevronLeft from "lucide-solid/icons/chevron-left";
import ChevronRight from "lucide-solid/icons/chevron-right";
import Diamond from "lucide-solid/icons/diamond";
import Pause from "lucide-solid/icons/pause";
import Play from "lucide-solid/icons/play";
import { Button, IconButton } from "../ui/Button";

interface TransportControlsProps {
  playing: boolean;
  hasVideo: boolean;
  hasKeyframes: boolean;
  disabled: boolean;
  onTogglePlay: () => void;
  onStepFrame: (direction: -1 | 1) => void;
  onStepKeyframe: (direction: -1 | 1) => void;
  onSetIn: () => void;
  onSetOut: () => void;
}

export default function TransportControls(props: TransportControlsProps) {
  const inactive = () => !props.hasVideo || props.disabled;

  return (
    <div class="flex items-center gap-1">
      <Button
        variant="secondary"
        size="md"
        title="Set in point (I)"
        disabled={inactive()}
        onClick={props.onSetIn}
      >
        <ArrowLeftToLine class="h-3.5 w-3.5" /> Set in
      </Button>

      <div class="mx-1 h-5 w-px bg-line" />

      <IconButton
        label="Previous keyframe"
        variant="ghost"
        disabled={inactive() || !props.hasKeyframes}
        onClick={() => props.onStepKeyframe(-1)}
      >
        <Diamond class="h-4 w-4" />
      </IconButton>
      <IconButton
        label="Previous frame"
        variant="ghost"
        disabled={inactive()}
        onClick={() => props.onStepFrame(-1)}
      >
        <ChevronLeft class="h-4 w-4" />
      </IconButton>
      <IconButton
        label={props.playing ? "Pause (Space)" : "Play (Space)"}
        variant="secondary"
        class="h-8 w-8 rounded-full border-line-strong hover:border-accent"
        disabled={inactive()}
        onClick={props.onTogglePlay}
      >
        {props.playing ? (
          <Pause class="h-4 w-4" />
        ) : (
          <Play class="h-4 w-4" />
        )}
      </IconButton>
      <IconButton
        label="Next frame"
        variant="ghost"
        disabled={inactive()}
        onClick={() => props.onStepFrame(1)}
      >
        <ChevronRight class="h-4 w-4" />
      </IconButton>
      <IconButton
        label="Next keyframe"
        variant="ghost"
        disabled={inactive() || !props.hasKeyframes}
        onClick={() => props.onStepKeyframe(1)}
      >
        <Diamond class="h-4 w-4" />
      </IconButton>

      <div class="mx-1 h-5 w-px bg-line" />

      <Button
        variant="secondary"
        size="md"
        title="Set out point (O)"
        disabled={inactive()}
        onClick={props.onSetOut}
      >
        Set out <ArrowRightToLine class="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
