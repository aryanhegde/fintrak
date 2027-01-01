import { AccountFilter } from "./account-filter";
import { DateFilter } from "./date-filter";

export const Filters = () => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <AccountFilter />
      <DateFilter />
    </div>
  );
};
