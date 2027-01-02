import { useNewTransaction } from "../hooks/use-new-transaction";
import { TransactionDialog } from "./transaction-dialog";

export function NewTransactionSheet() {
  const { isOpen, onClose } = useNewTransaction();
  return <TransactionDialog open={isOpen} onClose={onClose} />;
}
