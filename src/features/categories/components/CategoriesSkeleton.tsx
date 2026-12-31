import Bone from "@/components/Bone";

// Misma estructura que Categorías: encabezado con el formulario y la cuadrícula de tarjetas.
export default function CategoriesSkeleton() {
  return (
    <>
      <div className="fn-card flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center md:p-6">
        <div className="flex flex-1 flex-col gap-3">
          <Bone className="h-7 w-40" />
          <Bone className="h-3.5 w-64 max-w-full" />
        </div>
        <div className="flex w-full flex-col gap-3 md:w-auto">
          <Bone className="h-11 w-full" />
          <Bone className="-mb-1.5 h-3 w-14" />
          <div className="flex items-center gap-2">
            <Bone className="h-10 w-full md:w-64" />
            <Bone className="size-10 shrink-0" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} className="fn-card flex items-center gap-3 p-4 md:h-[4.5rem]">
            <Bone className="size-10 shrink-0" />
            <div className="flex flex-1 flex-col gap-2">
              <Bone className="h-3.5 w-24" />
              <Bone className="h-3 w-12" />
            </div>
            <Bone className="size-8 shrink-0" />
            <Bone className="size-8 shrink-0" />
          </div>
        ))}
      </div>
    </>
  );
}
