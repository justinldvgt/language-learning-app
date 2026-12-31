import { Selector } from "@astryxdesign/core/Selector";

export type PickerOption = {
  value: string;
  label: string;
  /** An emoji in front of the label. */
  icon?: string;
};

type PickerProps = {
  /** Read out by screen readers; the visible heading stands above the field. */
  label: string;
  options: PickerOption[];
  value: string;
  onChange: (value: string) => void;
};

/**
 * One choice from a list, in a single line. The list opens from the bottom on phones and as a menu on computers.
 * It is Astryx's Selector; its colours come from src/themes/canamany.
 */
export function Picker({ label, options, value, onChange }: PickerProps) {
  return (
    <Selector
      label={label}
      isLabelHidden
      size="lg"
      width="100%"
      presentation="adaptive"
      value={value}
      onChange={onChange}
      options={options.map(({ icon, ...option }) => ({
        ...option,
        icon: icon ? <span aria-hidden="true">{icon}</span> : undefined,
      }))}
    />
  );
}
