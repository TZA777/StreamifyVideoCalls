import { Coffee, LoaderIcon } from "lucide-react";
import { useThemeStore } from "../store/useThemeStore";  //to set pageLoader theme 

const PageLoader = () => {
  const { theme } = useThemeStore();
  return (
    <div className="min-h-screen flex items-center justify-center" data-theme={theme}>
      <LoaderIcon className="animate-spin size-10 text-primary" />
    </div>
  );
};
export default PageLoader;