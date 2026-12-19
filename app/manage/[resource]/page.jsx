import { notFound } from "next/navigation";
import DashboardShell from "../../../components/DashboardShell";
import ResourceWorkspace from "../../../components/ResourceWorkspace";
import { resources } from "../../../lib/resources";

export function generateStaticParams() {
  return resources.map((resource) => ({ resource: resource.id }));
}

export default async function ResourcePage({ params }) {
  const { resource: resourceId } = await params;
  const resource = resources.find((item) => item.id === resourceId);
  if (!resource) notFound();
  return <DashboardShell title={resource.label} breadcrumb={resource.label}><ResourceWorkspace key={resource.id} resource={resource} /></DashboardShell>;
}
