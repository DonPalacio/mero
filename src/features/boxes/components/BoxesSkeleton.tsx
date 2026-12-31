import Bone from "@/components/Bone";

// Misma estructura que Cajas: encabezado con el formulario y la cuadrícula de tarjetas.
export default function BoxesSkeleton() {
  return (
    <>
      <div className="fn-card flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center md:p-6">
        <div className="flex flex-1 flex-col gap-3">
          <Bone className="h-7 w-24" />
          <Bone className="h-3.5 w-full max-w-md" />
          <Bone className="h-3.5 w-3/4 max-w-sm" />
        </div>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 sm:grid-cols-[auto_auto] sm:items-center">
          <Bone className="col-span-2 h-3 w-14 sm:col-span-1 sm:col-start-1 sm:row-start-1" />
          <Bone className="col-span-2 h-10 sm:col-span-1 sm:col-start-1 sm:row-start-2 sm:w-64" />
          <Bone className="col-span-2 mt-1.5 h-3 w-40 sm:col-span-1 sm:col-start-1 sm:row-start-3" />
          <Bone className="col-span-2 h-10 sm:col-span-1 sm:col-start-1 sm:row-start-4 sm:w-64" />
          <Bone className="mt-1.5 h-10 sm:col-start-2 sm:row-start-2 sm:mt-0 sm:w-10" />
          <Bone className="mt-1.5 h-10 sm:col-start-2 sm:row-start-4 sm:mt-0 sm:w-10" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="fn-card flex min-h-34 flex-col justify-between gap-1 p-4 md:h-34">
            <div className="flex items-center gap-3">
              <Bone className="size-9 shrink-0" />
              <Bone className="h-3.5 w-24" />
              <Bone className="ml-auto size-8 shrink-0" />
            </div>
            <Bone className="h-7 w-36" />
            <div className="flex min-h-6 items-center">
              <Bone className="h-3 w-40" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
