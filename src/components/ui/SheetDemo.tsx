/** Dev component page only: opens the shadcn Sheet primitive with sample content. */
import { Button } from "./button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./sheet";

export function SheetDemo() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline">Open sample sheet</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Sample panel</SheetTitle>
          <SheetDescription>A bottom sheet on phones, a side panel from 768px.</SheetDescription>
        </SheetHeader>
        <p className="text-sm">Close it with the button, Esc, or a tap outside.</p>
      </SheetContent>
    </Sheet>
  );
}
