const fs = require('fs');
let content = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

// Inside unsubCourses:
content = content.replace(
  'setCourses(resolvedData);\n      } catch (err) {',
  'setCourses(resolvedData);\n        setIsLoading(false);\n      } catch (err) {'
);

content = content.replace(
  'setCourses([]);\n        return;',
  'setCourses([]);\n        setIsLoading(false);\n        return;'
);

fs.writeFileSync('src/context/StoreContext.tsx', content);
console.log("Added setIsLoading(false) to StoreContext.tsx");
