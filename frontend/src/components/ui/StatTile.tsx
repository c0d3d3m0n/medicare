import clsx from "clsx";

interface StatTileProps {
  label: string;
  value: number | string;
  helper?: string;
  onClick?: () => void;
}

export const StatTile: React.FC<StatTileProps> = ({ label, value, helper, onClick }) => {
  const isInteractive = typeof onClick === "function";

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={clsx("tile", isInteractive && "tile--interactive")}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
    >
    <p className="tile__label">{label}</p>
    <p className="tile__value">{value}</p>
    {helper ? <p className="tile__helper">{helper}</p> : null}
    </div>
  );
};

