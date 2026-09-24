import { ReactNode } from "react";
import { ArrowUpRight, CircleDashed } from "lucide-react";
import { Link } from "react-router-dom";
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </header>
  );
}
export function PanelHeading({
  icon,
  title,
  to,
  label = "Ver tudo",
}: {
  icon: ReactNode;
  title: string;
  to: string;
  label?: string;
}) {
  return (
    <div className="panel-heading">
      <h2>
        {icon}
        {title}
      </h2>
      <Link className="text-link" to={to}>
        {label}
        <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <CircleDashed size={28} />
      <h3>{title}</h3>
      {children && <p>{children}</p>}
    </div>
  );
}
export function StatusBadge({
  tone = "",
  children,
}: {
  tone?: string;
  children: ReactNode;
}) {
  return (
    <span className={`status-badge ${tone}`}>
      <span className="status-dot" />
      {children}
    </span>
  );
}
