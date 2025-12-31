import clsx from "clsx";

interface CardProps {
  className?: string;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ className, title, children, footer }) => (
  <div className={clsx("card", className)}>
    {title ? <div className="card__header">{title}</div> : null}
    <div className="card__body">{children}</div>
    {footer ? <div className="card__footer">{footer}</div> : null}
  </div>
);

