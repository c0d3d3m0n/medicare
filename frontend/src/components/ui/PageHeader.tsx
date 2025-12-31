interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, action }) => (
  <div className="page-header">
    <div>
      <h1 className="page-header__title">{title}</h1>
      {description ? <p className="page-header__subtitle">{description}</p> : null}
    </div>
    {action ? <div className="flex-between">{action}</div> : null}
  </div>
);

