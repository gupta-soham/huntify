import React, { useState } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "./popover";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { CalendarIcon } from "lucide-react";

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allowFuture?: boolean;
  disabled?: boolean;
}

const formatDateToDisplay = (dateString: string): string => {
  if (!dateString) return "";
  const [year, month] = dateString.split("-");
  const date = new Date(parseInt(year), parseInt(month) - 1);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });
};

const formatDateToStorage = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

const parseDateFromStorage = (dateString: string): Date | undefined => {
  if (!dateString) return undefined;
  const [year, month] = dateString.split("-");
  return new Date(parseInt(year), parseInt(month) - 1, 1);
};

const DatePicker = ({
  value,
  onChange,
  placeholder = "Select date",
  allowFuture = true,
  disabled = false,
}: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const selectedDate = parseDateFromStorage(value);
  const today = new Date();

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(formatDateToStorage(date));
      setOpen(false);
    }
  };

  const disabledDays = !allowFuture ? { after: today } : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-start text-left font-normal"
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {value ? formatDateToDisplay(value) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleSelect}
          disabled={disabledDays}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
};

export default DatePicker;
