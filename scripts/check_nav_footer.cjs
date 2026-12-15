const fs = require('fs');

function inspectFile(filePath, searchNodeId) {
  const c = fs.readFileSync(filePath, 'utf8');
  const lines = c.split(/\r?\n/);
  console.log(`=== ${filePath} ===`);
  lines.forEach((l, i) => {
    if (l.includes(searchNodeId)) {
      console.log(`Line ${i + 1}: ${l.trim().slice(0, 100)}`);
    }
  });
}

inspectFile('src/App.tsx', '538:521');
inspectFile('src/ResortsPage.tsx', '538:978');
inspectFile('src/ResortsPage.tsx', '538:1196');
inspectFile('src/ExperiencesPage.tsx', '538:1365');
inspectFile('src/ExperiencesPage.tsx', '538:1648');
inspectFile('src/FacilitiesPage.tsx', '538:1823');
inspectFile('src/FacilitiesPage.tsx', '538:2016');
inspectFile('src/PricingPage.tsx', '538:2814');
inspectFile('src/PricingPage.tsx', '538:3043');
