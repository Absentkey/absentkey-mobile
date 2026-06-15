import { type AccessRequest } from "@/lib/api/core";
export type DecisionItem =
  | {
      kind: "access-request";
      id: string;
      subject: string | null;
      requesterEmail: string | null;
      requesterName: string | null;
      timeoutAt: string;
      raw: AccessRequest;
    }
  | {
      kind: "pending-share";
      id: string;
      subject: string | null;
      ownerEmail: string | null;
      ownerName: string | null;
    }
  | {
      kind: "account-deletion";
      id: string;
      deletionScheduledAt: number;
    }
  | {
      kind: "key-creation";
      id: string;
    }
  | {
      kind: "recovery";
      id: string;
    };
