// lib/comments.ts - Local comments storage
interface Comment {
  id: string;
  x: number;
  y: number;
  text: string;
  author: string;
  timestamp: number;
  resolved: boolean;
}

class LocalCommentsStorage {
  private storageKey = "figma-comments";

  getComments(): Comment[] {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : [];
  }

  addComment(comment: Omit<Comment, "id" | "timestamp">): Comment {
    const newComment: Comment = {
      ...comment,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    const comments = this.getComments();
    comments.push(newComment);
    localStorage.setItem(this.storageKey, JSON.stringify(comments));

    return newComment;
  }

  updateComment(id: string, updates: Partial<Comment>): void {
    const comments = this.getComments();
    const index = comments.findIndex((c) => c.id === id);

    if (index !== -1) {
      comments[index] = { ...comments[index], ...updates };
      localStorage.setItem(this.storageKey, JSON.stringify(comments));
    }
  }

  deleteComment(id: string): void {
    const comments = this.getComments().filter((c) => c.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(comments));
  }

  resolveComment(id: string): void {
    this.updateComment(id, { resolved: true });
  }
}

export const commentsStorage = new LocalCommentsStorage();
export type { Comment };
