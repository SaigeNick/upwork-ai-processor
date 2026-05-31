// test.js
async function runTest() {
  const textToAnalyze = "Короче, ваш додаток постійно вилітає при спробі завантажити аватарку. Я вже тричі пробував, бісить капець. Виправте це негайно, або я вимагатиму повернення грошей! І ще додайте нормальний пошук по тегах.";

  console.log("Відправляю брудний текст на сервер...");

  try {
    const response = await fetch('http://localhost:5000/api/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ rawText: textToAnalyze })
    });

    const result = await response.json();
    
    console.log("\n--- РЕЗУЛЬТАТ ВІД ШІ ---");
    console.log(JSON.stringify(result, null, 2));

  } catch (error) {
    console.error("Помилка під час тесту:", error);
  }
}

runTest();