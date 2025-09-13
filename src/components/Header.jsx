export default function Header() {
  return (
    <header className="flex items-center  mx-auto w-full max-w-[1440px] gap-5 border-b border-white/5 px-7 py-5">
      <div>
        <h1 className="m-0 text-lg font-semibold">
          Demo — персонализация пушей для банковских продуктов
        </h1>
        <div className="text-sm text-slate-400">
          Загрузите CSV, проанализируйте 3 месяца и экспортируйте рекомендации в
          CSV.
        </div>
      </div>
      <div className="ml-auto text-sm text-slate-400">
        Дедлайн: 14.09.2025 23:59 (GMT+5)
      </div>
    </header>
  );
}
