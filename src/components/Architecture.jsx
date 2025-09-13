export default function Architecture() {
  return (
    <div className="rounded-xl bg-[#0b1220] p-6 shadow-md text-[#e6eef6]">
      <h2 className="text-lg font-semibold mb-4">Архитектура проекта</h2>
      <ul className="space-y-2 text-sm">
        <li>
          <span className="font-semibold">App.jsx</span> — главный компонент,
          управляет состоянием (профили, транзакции, переводы, результаты).
        </li>
        <li>
          <span className="font-semibold">components/</span> — UI-компоненты:
          <ul className="ml-4 list-disc list-inside space-y-1">
            <li>Header.jsx — шапка приложения</li>
            <li>Sidebar.jsx — загрузка файлов, параметры анализа</li>
            <li>Results.jsx — список рекомендаций</li>
            <li>Footer.jsx — футер с инфо</li>
            <li>Architecture.jsx — схема структуры (этот компонент)</li>
          </ul>
        </li>
        <li>
          <span className="font-semibold">utils/</span> — вспомогательные
          функции:
          <ul className="ml-4 list-disc list-inside space-y-1">
            <li>csv.js — парсинг CSV</li>
            <li>analysis.js — бизнес-логика анализа и генерации пушей</li>
          </ul>
        </li>
        <li>
          <span className="font-semibold">index.css</span> — Tailwind base,
          components и utilities.
        </li>
      </ul>
    </div>
  );
}
