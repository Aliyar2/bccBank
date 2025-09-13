import "./App.css";
import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import Results from "./components/Results";
import Footer from "./components/Footer";
import Architecture from "./components/Architecture";
import { parseCSV } from "./utils/csv";
import { runAnalysis } from "./utils/analysis";

export default function App() {
  const [profiles, setProfiles] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState("");
  const [templates, setTemplates] = useState(defaultTemplates);

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseCSV(text);

    if (type === "profiles") setProfiles(parsed);
    if (type === "transactions") setTransactions(parsed);
    if (type === "transfers") setTransfers(parsed);

    setSummary(
      `Загружены: профилей ${profiles.length}, транзакций ${transactions.length}, переводов ${transfers.length}.`
    );
  };

  const handleGenerateExample = () => {
    const p = `client_code,name,status,age,city,avg_monthly_balance_KZT
1,Рамазан,Стандартный клиент,34,Алматы,250000
2,Алия,Премиальный клиент,42,Караганда,1200000
3,Ильяс,Студент,22,Нур-Султан,40000
4,Зарема,Стандартный клиент,29,Алматы,800000`;

    const tx = `date,category,amount,currency,client_code
2025-08-05,Такси,3200,KZT,1
2025-08-08,Путешествия,24000,KZT,1
2025-08-12,Кафе и рестораны,12000,KZT,2
2025-08-03,Ювелирные украшения,150000,KZT,2
2025-07-21,Едим дома,3500,KZT,3
2025-08-02,Такси,1800,KZT,4
2025-07-30,Отели,60000,USD,1`;

    const tr = `date,type,direction,amount,currency,client_code
2025-07-01,salary_in,in,300000,KZT,1
2025-07-01,salary_in,in,900000,KZT,2
2025-07-05,fx_buy,out,1000,USD,1`;

    setProfiles(parseCSV(p));
    setTransactions(parseCSV(tx));
    setTransfers(parseCSV(tr));
    setSummary(
      "Сгенерирован пример для 4 клиентов. Нажмите 'Проанализировать и сгенерировать'."
    );
  };

  const handleRunAnalysis = (params) => {
    if (profiles.length === 0) {
      alert("Загрузите профили или сгенерируйте пример");
      return;
    }
    try {
      const rows = runAnalysis(
        profiles,
        transactions,
        transfers,
        params,
        templates
      );
      setResults(rows);
      setSummary(
        `Готово — сгенерировано рекомендаций для ${rows.length} клиентов.`
      );
    } catch (e) {
      alert("Ошибка анализа: " + e.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b  from-[#071028] to-[#081422] text-[#e6eef6]">
      <Header />
      <div
        className="
          mx-auto w-full max-w-[1440px] px-3 sm:px-6 lg:px-8
          flex flex-col gap-6
          md:grid md:grid-cols-[1fr] 
          lg:grid-cols-[320px_1fr]
          xl:grid-cols-[360px_1fr]
        "
      >
        <Sidebar
          onFileUpload={handleFileUpload}
          onGenerateExample={handleGenerateExample}
          onRunAnalysis={handleRunAnalysis}
          templates={templates}
          setTemplates={setTemplates}
        />
        <div className="space-y-6">
          <Results results={results} summary={summary} />
          <Architecture />
        </div>
      </div>
      <Footer />
    </div>
  );
}

const defaultTemplates = `
{travel}: {name}, в {month} у вас много поездок/такси. С тревел-картой часть расходов вернулась бы кешбэком. Открыть карту в приложении.
{premium}: {name}, у вас стабильно крупный остаток и траты в ресторанах. Премиальная карта даст повышенный кешбэк и бесплатные снятия. Открыть карту в приложении.
{cc}: {name}, ваши топ-категории — {cat1}, {cat2}, {cat3}. Кредитная карта даёт до 10% в любимых категориях и на онлайн-сервисы. Оформить карту.
{fx}: {name}, вы часто платите в {fx_curr}. В приложении выгодный обмен и авто-покупка по целевому курсу. Настроить обмен.
{deposit}: {name}, у вас остаются свободные средства. Разместите их на вкладе — удобно копить и получать вознаграждение. Открыть вклад.
{invest}: {name}, попробуйте инвестиции с низким порогом входа и без комиссий на старт. Открыть счёт.
{cashloan}: {name}, если нужен запас на крупные траты — можно оформить кредит наличными с гибкими выплатами. Узнать доступный лимит.`;
