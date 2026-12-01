import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Search } from "lucide-react";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Input } from "./Input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";
import { Switch } from "./Switch";
import { Textarea } from "./Textarea";

const meta: Meta = {
  title: "Shared/Primitives/FormControls",
};

export default meta;
type Story = StoryObj;

const Controls = () => (
  <div className="flex max-w-md flex-col gap-3">
    <div className="flex items-center gap-2">
      <Input aria-label="검색" placeholder="검색어" startIcon={<Search className="h-4 w-4" />} />
      <Button variant="outline">필터</Button>
    </div>
    <Input aria-label="이름" placeholder="이름" />
    <Input aria-label="오류" defaultValue="잘못된 값" aria-invalid />
    <Input aria-label="비활성" placeholder="비활성" disabled />
    <Select>
      <SelectTrigger aria-label="분야">
        <SelectValue placeholder="분야 선택" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">전체</SelectItem>
        <SelectItem value="free">무료</SelectItem>
      </SelectContent>
    </Select>
    <Textarea aria-label="메모" placeholder="메모" />
    <div className="flex items-center gap-3">
      <Checkbox aria-label="미선택" />
      <Checkbox aria-label="선택" defaultChecked />
      <Switch aria-label="꺼짐" />
      <Switch aria-label="켜짐" defaultChecked />
    </div>
  </div>
);

export const Default: Story = { render: () => <Controls /> };

export const DarkMode: Story = {
  render: () => (
    <div className="dark rounded-lg bg-background p-4 text-foreground">
      <Controls />
    </div>
  ),
};
