import { fmtAmount } from "../utils/formatting";

export default function Results({ results, summary }) {
  // Функция для экспорта результатов анализа в CSV
  const downloadResultsCSV = () => {
    if (!results || results.length === 0) {
      alert("Нет данных для скачивания. Сначала проанализируйте файлы!");
      return;
    }

    const header =
      "client_name,client_status,client_city,reason,value,product,push";
    const csvContent = results
      .map((r) =>
        [
          r.client_name,
          r.client_status,
          r.client_city,
          r.reason,
          r.value,
          r.product,
          r.push,
        ]
          .map((v) => `"${v}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([header + "\n" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "push_recommendations.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Функция для скачивания примера CSV
  const downloadExampleCSV = () => {
    const example = `client_name,client_status,client_city,reason,value,product,push
Рамазан,Стандартный клиент,Алматы,Пример причины,27400,Карта для путешествий,"Рамазан, в августе вы сделали 12 поездок на такси на 27 400 ₸. С картой для путешествий вернули бы ≈1 100 ₸. Откройте карту в приложении."`;

    const blob = new Blob([example], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "example_output.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <main>
      <div className="rounded-xl bg-[#0b1220] p-4 shadow-md">
        {/* Заголовок и кнопки */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-base md:text-lg">Результаты</h3>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              className="w-full sm:w-auto rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-[#042028]"
              onClick={downloadResultsCSV}
            >
              Экспорт CSV
            </button>
            <button
              className="w-full sm:w-auto rounded-lg bg-teal-400 px-3 py-2 text-sm font-medium text-[#042028]"
              onClick={downloadExampleCSV}
            >
              Скачать пример
            </button>
          </div>
        </div>

        {/* Сводка */}
        {summary && (
          <div className="mt-3 rounded-lg bg-white/5 p-2 text-sm text-slate-200">
            {summary}
          </div>
        )}

        {/* Карточки */}
        <div className="mt-3 space-y-3">
          {results.map((r, i) => (
            <div
              key={i}
              className="
                grid gap-3 p-3 text-sm rounded-lg bg-white/5
                sm:grid-cols-1
                md:grid-cols-[1fr_160px] 
                lg:grid-cols-[1fr_200px_200px]
              "
            >
              {/* Левая часть */}
              <div>
                <strong className="block text-sm md:text-base">
                  {r.client_name} — {r.client_status} — {r.client_city}
                </strong>
                <div className="text-xs text-slate-400 mt-1">{r.reason}</div>
              </div>

              {/* Центр */}
              <div className="text-xs md:text-right md:self-center">
                Ожид. выгода:{" "}
                <span className="font-medium text-cyan-400">
                  {fmtAmount(r.value)}
                </span>
              </div>

              {/* Правая часть */}
              <div className="md:text-left">
                <div className="inline-block rounded-full bg-white/10 px-2 py-1 text-xs text-slate-200">
                  {r.product}
                </div>
                <div className="mt-1 text-xs text-slate-400">{r.push}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
