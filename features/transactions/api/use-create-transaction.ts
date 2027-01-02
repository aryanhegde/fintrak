import { toast } from "sonner";
import { InferRequestType, InferResponseType } from "hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { client } from "@/lib/hono";
import { parseApiResponse } from "@/lib/api-response";

type ResponseType = InferResponseType<
  typeof client.api.transactions.$post,
  200
>;
type RequestType = InferRequestType<
  typeof client.api.transactions.$post
>["json"];

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<ResponseType, Error, RequestType>({
    mutationFn: async (json) => {
      const response = await client.api.transactions.$post({ json });

      return parseApiResponse<ResponseType>(response);
    },
    onSuccess: (result) => {
      toast.success("Transaction created", {
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await parseApiResponse(
                await client.api.transactions[":id"].$delete({
                  param: { id: result.data.id },
                })
              );
              for (const key of ["transactions", "summary", "insights"])
                queryClient.invalidateQueries({ queryKey: [key] });
              toast.success("Entry removed");
            } catch {
              toast.error("Could not undo transaction");
            }
          },
        },
      });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
    onError: () => {
      toast.error("Failed to create transaction");
    },
  });

  return mutation;
};
