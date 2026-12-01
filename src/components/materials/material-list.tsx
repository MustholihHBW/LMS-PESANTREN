import { Download, FileText, Link2 } from "lucide-react";

export type MaterialView = {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string | null;
  createdAt: Date;
};

type MaterialListProps = {
  materials: MaterialView[];
  renderActions?: (material: MaterialView) => React.ReactNode;
};

function isExternal(url: string) {
  return url.startsWith("http://") || url.startsWith("https://");
}

export function MaterialList({ materials, renderActions }: MaterialListProps) {
  return (
    <ul className="divide-y rounded-lg border">
      {materials.map((material) => (
        <li
          key={material.id}
          className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <div className="rounded-md bg-primary/10 p-2 text-primary">
              {material.fileUrl && isExternal(material.fileUrl) ? (
                <Link2 className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium">{material.title}</p>
              {material.description ? (
                <p className="text-xs text-muted-foreground">
                  {material.description}
                </p>
              ) : null}
              <p className="mt-1 text-xs text-muted-foreground">
                {material.createdAt.toLocaleDateString("id-ID")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {material.fileUrl ? (
              <a
                href={material.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-muted"
              >
                <Download className="h-3.5 w-3.5" />
                Buka
              </a>
            ) : null}
            {renderActions?.(material)}
          </div>
        </li>
      ))}
    </ul>
  );
}
