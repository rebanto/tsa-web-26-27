export interface TreeNode {
  id: string;
  title: string;
  detail?: string;
  lessonId?: string;
  href?: string;
  children?: TreeNode[];
}
