import { useQuery } from "@tanstack/react-query";
import { applicationService } from "../controller/applications.service";
import { applicationKeys } from "../keys/applications-keys";

export const useGetApplications = () => {
  return useQuery({
    queryKey: applicationKeys.all,
    queryFn: () => applicationService.getAll(),
  });
};
