"use client";

/** Aviso de erro legível, mostrado quando uma consulta ao banco falha. */
export default function ErrorNotice({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-[18px] border border-[#e2b4a3] bg-[#fbede6] p-5 text-[#6e2810]">
      <p className="font-serif text-[1.25rem] font-semibold">Ocorreu um problema</p>
      <p className="mt-2 break-words text-base">{message}</p>
      <p className="mt-3 text-[0.9375rem]">Verifique a internet e tente de novo.</p>
    </div>
  );
}
