"use client";

import { Check, ChevronDown, Loader2, MoreHorizontal, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Section } from "../_components/dev-shell";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** 見本を並べる枠。label は状態名（Default / Disabled など） */
function Demo({ label, children, className }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <div className="space-y-1.5">
      {label && <p className="font-mono text-[11px] text-muted-foreground">{label}</p>}
      <div className={className ?? "flex flex-wrap items-center gap-2"}>{children}</div>
    </div>
  );
}

const VARIANTS = ["default", "secondary", "outline", "ghost", "danger", "warning", "destructive", "link"] as const;
const SIZES = ["xs", "sm", "default", "lg"] as const;
const VARIANT_LABEL: Record<(typeof VARIANTS)[number], string> = {
  default: "solid",
  secondary: "soft",
  outline: "outline",
  ghost: "ghost",
  danger: "danger",
  warning: "warning",
  destructive: "destructive",
  link: "link",
};

export function ComponentCatalog() {
  return (
    <div className="space-y-12">
      <Section title="Button" description="Radix Themes の variant に対応（default = solid / secondary = soft / outline / ghost）。アイコンだけのボタンには aria-label を付ける">
        <div className="space-y-4 rounded-xl border bg-card p-4">
          <Demo label="variant">
            {VARIANTS.map((v) => (
              <Button key={v} variant={v}>
                {VARIANT_LABEL[v]}
              </Button>
            ))}
          </Demo>
          <Demo label="size">
            {SIZES.map((s) => (
              <Button key={s} size={s}>
                <Plus /> {s}
              </Button>
            ))}
            <Button size="icon" variant="outline" aria-label="追加">
              <Plus />
            </Button>
          </Demo>
          <Demo label="state">
            <Button disabled>Disabled</Button>
            <Button disabled>
              <Loader2 className="animate-spin" /> 保存中…
            </Button>
            <Button variant="outline" aria-invalid>
              aria-invalid
            </Button>
          </Demo>
          <Demo label="AI">
            <Button className="bg-ai text-white hover:bg-ai/90">
              <Sparkles /> AI に提案してもらう
            </Button>
            <Button variant="outline" className="border-ai/40 text-ai-foreground hover:bg-ai-subtle">
              <Check /> 提案を適用
            </Button>
          </Demo>
        </div>
      </Section>

      <Section title="Badge" description="Radix と同じく soft が既定（default）。secondary は gray の soft">
        <Demo>
          <Badge>soft</Badge>
          <Badge variant="solid">solid</Badge>
          <Badge variant="secondary">gray</Badge>
          <Badge variant="outline">outline</Badge>
          <Badge variant="danger">danger</Badge>
          <Badge variant="destructive">destructive</Badge>
          <Badge className="bg-ai-subtle text-ai-foreground">
            <Sparkles /> AI 提案
          </Badge>
          <Badge variant="warning">warning</Badge>
          <Badge className="border-warning-border bg-warning-subtle text-warning-foreground">要確認</Badge>
        </Demo>
      </Section>

      <Section title="フォーム" description="Label + 入力。エラーは aria-invalid と文言で示す">
        <div className="grid gap-6 rounded-xl border bg-card p-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="d-name">名前</Label>
            <Input id="d-name" placeholder="山田 太郎" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="d-search">検索</Label>
            <div className="relative">
              <Search className="absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="d-search" placeholder="キーワード" className="pl-8" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="d-invalid">エラー</Label>
            <Input id="d-invalid" defaultValue="abc" aria-invalid />
            <p className="text-sm text-destructive">半角数字で入力してください</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="d-disabled">無効</Label>
            <Input id="d-disabled" placeholder="編集できません" disabled />
          </div>
          <div className="space-y-1.5">
            <Label>種別</Label>
            <Select defaultValue="all">
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべて</SelectItem>
                <SelectItem value="open">募集中</SelectItem>
                <SelectItem value="closed">終了</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <SliderDemo />
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="d-note">メモ</Label>
            <Textarea id="d-note" placeholder="自由記述" />
          </div>
          <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
            <div className="flex items-center gap-2">
              <Checkbox id="d-check" defaultChecked />
              <Label htmlFor="d-check">チェック</Label>
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id="d-check2" disabled />
              <Label htmlFor="d-check2">無効</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="d-switch" defaultChecked />
              <Label htmlFor="d-switch">スイッチ</Label>
            </div>
          </div>
        </div>
      </Section>

      <Section title="切り替え" description="Tabs は表示の切り替え、ToggleGroup は絞り込み">
        <div className="space-y-4 rounded-xl border bg-card p-4">
          <Tabs defaultValue="a">
            <TabsList>
              <TabsTrigger value="a">候補</TabsTrigger>
              <TabsTrigger value="b">保留</TabsTrigger>
              <TabsTrigger value="c">見送り</TabsTrigger>
            </TabsList>
            <TabsContent value="a" className="pt-2 text-sm text-muted-foreground">
              候補のタブの中身
            </TabsContent>
            <TabsContent value="b" className="pt-2 text-sm text-muted-foreground">
              保留のタブの中身
            </TabsContent>
            <TabsContent value="c" className="pt-2 text-sm text-muted-foreground">
              見送りのタブの中身
            </TabsContent>
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList variant="line">
              <TabsTrigger value="a">line</TabsTrigger>
              <TabsTrigger value="b">variant</TabsTrigger>
            </TabsList>
          </Tabs>
          <ToggleGroup type="single" defaultValue="all" variant="outline">
            <ToggleGroupItem value="all">すべて</ToggleGroupItem>
            <ToggleGroupItem value="new">新着</ToggleGroupItem>
            <ToggleGroupItem value="match">マッチ度順</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </Section>

      <Section title="Card" description="一覧の1件・詳細のまとまり">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>カードのタイトル</CardTitle>
              <CardDescription>補足の説明文</CardDescription>
              <CardAction>
                <RowMenu />
              </CardAction>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary">TypeScript</Badge>
                <Badge variant="secondary">React</Badge>
                <Badge variant="outline">リモート可</Badge>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">進捗</span>
                  <span className="font-medium tabular">72%</span>
                </div>
                <Progress value={72} />
              </div>
            </CardContent>
            <CardFooter className="gap-2">
              <Button size="sm">詳細</Button>
              <Button size="sm" variant="outline">
                保留
              </Button>
            </CardFooter>
          </Card>
          <Card className="border-ai/40 bg-ai-subtle/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-1.5 text-ai-foreground">
                <Sparkles className="size-4" /> AI の提案
              </CardTitle>
              <CardDescription>AI が関わる要素は ai 系のトークンで区別する</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="text-xs text-ai-foreground">✓ 一覧を確認 ✓ 条件を照合</p>
              <p>条件に合う候補が 3 件見つかりました。理由を添えて提案します。</p>
              <p className="rounded-md border border-warning-border bg-warning-subtle px-2 py-1 text-xs text-warning-foreground">
                注意: 1 件は希望時期が合っていません
              </p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button size="sm" className="bg-ai text-white hover:bg-ai/90">
                <Check /> 適用
              </Button>
              <Button size="sm" variant="ghost">
                <X /> 却下
              </Button>
            </CardFooter>
          </Card>
        </div>
      </Section>

      <Section title="Table">
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>名前</TableHead>
                <TableHead>状態</TableHead>
                <TableHead className="text-right">スコア</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ["佐藤 花子", "候補", 92],
                ["鈴木 一郎", "保留", 78],
                ["高橋 美咲", "見送り", 41],
              ].map(([name, status, score]) => (
                <TableRow key={name}>
                  <TableCell className="font-medium">{name}</TableCell>
                  <TableCell>
                    <Badge variant={status === "見送り" ? "outline" : "secondary"}>{status}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular">{score}</TableCell>
                  <TableCell>
                    <RowMenu />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>

      <Section title="Avatar">
        <Demo>
          <Avatar size="sm">
            <AvatarFallback>佐</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>鈴</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>高</AvatarFallback>
          </Avatar>
          <Separator orientation="vertical" className="mx-2 h-8" />
          <AvatarGroup>
            {["佐", "鈴", "高"].map((n) => (
              <Avatar key={n}>
                <AvatarFallback>{n}</AvatarFallback>
              </Avatar>
            ))}
            <AvatarGroupCount>+4</AvatarGroupCount>
          </AvatarGroup>
        </Demo>
      </Section>

      <Section title="オーバーレイ" description="Dialog（確認）・Sheet（詳細の横出し）・Popover・DropdownMenu・Tooltip">
        <Demo>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>削除しますか？</DialogTitle>
                <DialogDescription>この操作は元に戻せません。</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">キャンセル</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="danger">
                    <Trash2 /> 削除
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Sheet</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>詳細</SheetTitle>
                <SheetDescription>一覧から選んだ1件の詳細を横に出す</SheetDescription>
              </SheetHeader>
              <div className="space-y-3 px-4 text-sm">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-24 w-full" />
              </div>
            </SheetContent>
          </Sheet>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline">
                Popover <ChevronDown />
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <PopoverHeader>
                <PopoverTitle>マッチの理由</PopoverTitle>
                <PopoverDescription>スキル・時期・条件がどれだけ合っているか</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
          <RowMenu label="DropdownMenu" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">Tooltip</Button>
            </TooltipTrigger>
            <TooltipContent>補足の説明</TooltipContent>
          </Tooltip>
        </Demo>
      </Section>

      <Section title="読み込み・トースト">
        <div className="space-y-4">
          <Demo label="Skeleton" className="grid max-w-md gap-2">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          </Demo>
          <Demo label="Toast（sonner）">
            <Button
              variant="outline"
              onClick={() => toast.success("保存しました", { action: { label: "元に戻す", onClick: () => toast("元に戻しました") } })}
            >
              成功 + 元に戻す
            </Button>
            <Button
              variant="outline"
              onClick={() => toast.error("保存できませんでした", { description: "通信を確認して再度お試しください", action: { label: "再試行", onClick: () => {} } })}
            >
              エラー + 再試行
            </Button>
            <Button
              variant="outline"
              onClick={() => toast("AI の提案を適用しました（2件）", { icon: <span className="size-2 rounded-full bg-ai" /> })}
            >
              AI 適用
            </Button>
          </Demo>
        </div>
      </Section>

      {/* アプリ固有のコンポーネント（候補カードなど）を作ったら、ここに状態ごとの見本を足す */}
    </div>
  );
}

function SliderDemo() {
  const [value, setValue] = useState([60]);
  return (
    <div className="space-y-2.5">
      <div className="flex justify-between">
        <Label>しきい値</Label>
        <span className="text-sm text-muted-foreground tabular">{value[0]}%</span>
      </div>
      <Slider value={value} onValueChange={setValue} max={100} step={5} aria-label="しきい値" />
    </div>
  );
}

function RowMenu({ label }: { label?: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {label ? (
          <Button variant="outline">{label}</Button>
        ) : (
          <Button variant="ghost" size="icon-sm" aria-label="メニュー">
            <MoreHorizontal />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>操作</DropdownMenuLabel>
        <DropdownMenuItem>編集</DropdownMenuItem>
        <DropdownMenuItem>複製</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">削除</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
