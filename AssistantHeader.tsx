import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  title: string;
  back?: { label: string; action: () => void };
  trailing?: ReactNode;
};

export function AssistantHeader({ title, back, trailing }: Props) {
  return <header className="delivery-header">
    {back ? <button className="delivery-back" aria-label={back.label} onClick={back.action}>
      <ChevronLeft aria-hidden="true" />
    </button> : <span />}
    <strong>{title}</strong>
    {trailing ?? <span />}
  </header>;
}
