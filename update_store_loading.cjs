const fs = require('fs');
let content = fs.readFileSync('src/context/StoreContext.tsx', 'utf-8');

// 1. Add isLoading to StoreContextType
content = content.replace(
  'type StoreContextType = {',
  'type StoreContextType = {\n  isLoading: boolean;'
);

// 2. Add isLoading state to StoreProvider
content = content.replace(
  'const [loggedStudentId, setLoggedStudentId] = useState<string | null>(localStorage.getItem(\'loggedStudentId\'));',
  'const [loggedStudentId, setLoggedStudentId] = useState<string | null>(localStorage.getItem(\'loggedStudentId\'));\n  const [isLoading, setIsLoading] = useState<boolean>(true);'
);

// 3. Add to provider value
content = content.replace(
  'isAdmin, loggedStudentId, loginAdmin, logoutAdmin, loginStudent, logoutStudent',
  'isLoading, isAdmin, loggedStudentId, loginAdmin, logoutAdmin, loginStudent, logoutStudent'
);

fs.writeFileSync('src/context/StoreContext.tsx', content);
console.log("Added isLoading to StoreContext.tsx");
