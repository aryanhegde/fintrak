import { useOpenTransaction } from "../hooks/use-open-transaction";
import { TransactionDialog } from "./transaction-dialog";

export function EditTransactionSheet() {
  const { id, isOpen, onClose } = useOpenTransaction();
  return <TransactionDialog id={id} open={isOpen} onClose={onClose} />;
}
