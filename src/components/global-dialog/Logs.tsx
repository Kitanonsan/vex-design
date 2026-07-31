"use client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "../ui/button";
import { Log, useMessageStore } from "@/stores/message/useMessageStore";
import { log } from "console";

const mockLogs: Log[] = [
  {
    id: "log-001",
    timestamp: "2026-07-22T08:30:00.000Z",
    title: "User Authentication Success",
    message: "User 'john_doe' successfully logged in from IP 192.168.1.45",
    type: "info",
  },
  {
    id: "log-002",
    timestamp: "2026-07-22T08:32:15.000Z",
    title: "High Memory Usage Warning",
    message: "Server memory usage exceeded 85% threshold (Current: 87.4%)",
    type: "warning",
  },
  {
    id: "log-003",
    timestamp: "2026-07-22T08:35:42.000Z",
    title: "Database Connection Failed",
    message:
      "Connection timeout after 5000ms while connecting to PostgreSQL cluster",
    type: "error",
  },
  {
    id: "log-004",
    timestamp: "2026-07-22T08:40:00.000Z",
    title: "Automated Backup Completed",
    message:
      "Daily database snapshot 'db_backup_20260722' saved successfully to S3",
    type: "info",
  },
  {
    id: "log-005",
    timestamp: "2026-07-22T08:42:10.000Z",
    title: "API Rate Limit Approaching",
    message:
      "Client 'partner-app-v2' has used 90% of hourly quota (4500/5000 requests)",
    type: "warning",
  },
  {
    id: "log-006",
    timestamp: "2026-07-22T08:45:19.000Z",
    title: "Payment Gateway Timeout",
    message:
      "Failed to process charge via Stripe API: HTTP 504 Gateway Timeout",
    type: "error",
  },
  {
    id: "log-007",
    timestamp: "2026-07-22T08:50:03.000Z",
    title: "Profile Updated",
    message: "User ID 'usr_99812' updated profile picture and phone number",
    type: "info",
  },
  {
    id: "log-008",
    timestamp: "2026-07-22T08:53:27.000Z",
    title: "Unhandled Promise Rejection",
    message:
      "Error at /api/v1/checkout: Cannot read properties of undefined (reading 'cartId')",
    type: "error",
  },
];

export default function Logs() {
  const { logs, openLogs, closeLogs, clearLogs } = useMessageStore();

  return (
    <Dialog
      open={openLogs}
      onOpenChange={(open) => {
        if (!open) {
          closeLogs();
        }
      }}
    >
      <DialogContent className="w-lg">
        <DialogHeader>
          <DialogTitle>Logs</DialogTitle>
        </DialogHeader>
        <div className="w-ful h-auto max-h-120 p-2 scrollbar-gutter-stable overflow-auto">
          {logs.map((log) => (
            <div
              className={`text-sm ${log.type === "error" ? "text-red-500" : ""}`}
              key={log.id}
            >
              <p>
                <span className="font-bold">{log.type}</span> {log.timestamp}
              </p>
              <p className="wrap-break-word">{log.message}</p>
              <br />
              <br />
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button
            onClick={() => {
              clearLogs();
            }}
          >
            Clear
          </Button>
          <Button
            onClick={() => {
              closeLogs();
            }}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
