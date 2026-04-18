import { Input } from "@/components/ui/input";

type SearchInputProps = {
  defaultValue?: string;
  placeholder: string;
  name: string;
};

export function SearchInput({ defaultValue, placeholder, name }: SearchInputProps) {
  return <Input defaultValue={defaultValue} name={name} placeholder={placeholder} />;
}
