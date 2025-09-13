import { useState } from "react";

export default function Sidebar({
  onFileUpload,
  onGenerateExample,
  onRunAnalysis,
  templates,
  setTemplates,
}) {
  const [usdRate, setUsdRate] = useState(470);
  const [eurRate, setEurRate] = useState(510);
  const [cashbackLimit, setCashbackLimit] = useState(15000);

  const handleRun = () => {
    onRunAnalysis({ usdRate, eurRate, cashbackLimit });
  };

  return (
    <aside className="rounded-xl bg-[#0b1220] p-4 shadow-md break-words">
      <h3 className="font-semibold text-base md:text-lg break-words">
        Входные файлы
      </h3>

      {/* Профили */}
      <div className="mt-3">
        <label className="text-sm text-slate-400 block break-words">
          Профили (profiles.csv)
        </label>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => onFileUpload(e, "profiles")}
          className="mt-1 block w-full text-sm"
        />
        <div className="text-xs text-slate-500 mt-1 break-words">
          Формат: client_code,name,status,age,city,avg_monthly_balance_KZT
        </div>
      </div>

      {/* Транзакции */}
      <div className="mt-3">
        <label className="text-sm text-slate-400 block break-words">
          Транзакции (transactions.csv)
        </label>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => onFileUpload(e, "transactions")}
          className="mt-1 block w-full text-sm"
        />
        <div className="text-xs text-slate-500 mt-1 break-words">
          date,category,amount,currency,client_code
        </div>
      </div>

      {/* Переводы */}
      <div className="mt-3">
        <label className="text-sm text-slate-400 block break-words">
          Переводы (transfers.csv)
        </label>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => onFileUpload(e, "transfers")}
          className="mt-1 block w-full text-sm"
        />
        <div className="text-xs text-slate-500 mt-1 break-words">
          date,type,direction,amount,currency,client_code
        </div>
      </div>

      {/* Кнопки */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:gap-2">
        <button
          className="w-full sm:w-auto rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-[#042028]"
          onClick={handleRun}
        >
          Проанализировать
        </button>
        <button
          className="w-full sm:w-auto rounded-lg bg-teal-500 px-3 py-2 text-sm font-medium text-[#042028]"
          onClick={onGenerateExample}
        >
          Сгенерировать пример
        </button>
      </div>

      <hr className="my-3 border-white/5" />

      {/* Параметры расчета */}
      <h4 className="font-medium text-sm md:text-base break-words">
        Параметры расчёта
      </h4>
      <div className="text-xs text-slate-500 break-words">
        (Можно корректировать для финального решения)
      </div>

      <div className="mt-2 flex flex-col sm:flex-row sm:gap-2">
        <input
          type="number"
          value={usdRate}
          onChange={(e) => setUsdRate(Number(e.target.value))}
          className="w-full sm:w-28 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"
          placeholder="USD курс"
        />
        <input
          type="number"
          value={eurRate}
          onChange={(e) => setEurRate(Number(e.target.value))}
          className="w-full sm:w-28 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"
          placeholder="EUR курс"
        />
      </div>

      <div className="mt-2">
        <label className="text-sm text-slate-400 block break-words">
          Ограничение кешбэка в месяц (₸)
        </label>
        <input
          type="number"
          value={cashbackLimit}
          onChange={(e) => setCashbackLimit(Number(e.target.value))}
          className="mt-1 w-full sm:w-40 rounded-lg border border-white/10 bg-white/5 p-2 text-sm"
        />
      </div>

      <hr className="my-3 border-white/5" />

      {/* Шаблоны пушей */}
      <h4 className="font-medium text-sm md:text-base break-words">
        Шаблоны пушей
      </h4>
      <div className="text-xs text-slate-500 break-words">
        Вы можете редактировать шаблоны прямо тут.
      </div>
      <textarea
        value={templates}
        onChange={(e) => setTemplates(e.target.value)}
        className="mt-2 w-full min-h-[120px] rounded-lg border border-white/10 bg-white/5 p-2 text-sm break-words"
      />
    </aside>
  );
}
