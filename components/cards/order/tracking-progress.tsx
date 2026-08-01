import TrackingStep, {
  type TrackingStepData,
} from "@/components/cards/order/tracking-step";

type TrackingProgressProps = Readonly<{
  steps: TrackingStepData[];
}>;

export default function TrackingProgress({
  steps,
}: TrackingProgressProps) {
  return (
    <ol className="mt-5">
      {steps.map((step, index) => (
        <TrackingStep
          key={step.id}
          step={step}
          last={index === steps.length - 1}
        />
      ))}
    </ol>
  );
}
