import { useQuery } from "@tanstack/react-query";
import { getAuthUser } from "../lib/api";

const useAuthUser = () => {
  const authUser = useQuery({
    queryKey: ["authUser"],
    queryFn: getAuthUser,
    retry: false, //tan stack will retry only once----generally +3 times
    
  });
  //console.log(authUser);
  return {isLoading: authUser.isLoading, authUser:authUser.data?.user};
};

export default useAuthUser;
