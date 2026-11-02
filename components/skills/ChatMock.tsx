"use client";

import React, { useState } from "react";

export default function ChatMock() {
  const [activeTab, setActiveTab] = useState<"direct" | "room">("direct");

  return (
    <div className="chat-mock-window" role="region" aria-label="Real-time chat application mockup">
      {/* Window / App Header */}
      <div className="chat-mock-header">
        <div className="chat-window-dots" aria-hidden="true">
          <span className="window-dot red" />
          <span className="window-dot yellow" />
          <span className="window-dot green" />
        </div>
        <div className="chat-caption-tag">Illustrative UI</div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="chat-mode-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "direct"}
          className={`chat-tab-btn${activeTab === "direct" ? " active" : ""}`}
          onClick={() => setActiveTab("direct")}
        >
          1-to-1 Private
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "room"}
          className={`chat-tab-btn${activeTab === "room" ? " active" : ""}`}
          onClick={() => setActiveTab("room")}
        >
          Multi-User Room (#general)
        </button>
      </div>

      {/* Call Strip: Voice & Video Calling */}
      <div className="chat-call-bar" aria-label="Active voice and video call session">
        <div className="call-info">
          <span className="call-pulse-dot" />
          <span className="call-status">Active Stream • 04:12</span>
        </div>
        <div className="call-controls" aria-label="Call controls">
          <button type="button" className="call-action-btn" aria-label="Voice mute toggle" title="Voice audio">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </button>
          <button type="button" className="call-action-btn" aria-label="Video camera toggle" title="Video stream">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m22 8-6 4 6 4V8Z" />
              <rect width="14" height="12" x="2" y="6" rx="2" />
            </svg>
          </button>
          <span className="call-badge">WebRTC / WebSocket</span>
        </div>
      </div>

      {/* Message Feed */}
      <div className="chat-messages-container" aria-label="Chat messages feed">
        {activeTab === "direct" ? (
          <>
            <div className="chat-msg incoming">
              <div className="msg-sender">Client</div>
              <div className="msg-bubble">
                Connecting via full-duplex WebSocket channel. Can you check the concurrent worker load?
              </div>
              <div className="msg-meta">10:42 AM • Delivered</div>
            </div>

            <div className="chat-msg outgoing">
              <div className="msg-bubble">
                Flask background worker dispatched. Handled across active Python threads without blocking the event loop.
              </div>
              <div className="msg-meta">10:43 AM • Read</div>
            </div>

            <div className="chat-msg incoming">
              <div className="msg-sender">Client</div>
              <div className="msg-bubble">Video stream latency is sub-100ms. Excellent throughput.</div>
              <div className="msg-meta">10:44 AM • Delivered</div>
            </div>
          </>
        ) : (
          <>
            <div className="chat-msg incoming">
              <div className="msg-sender">Hostel Admin</div>
              <div className="msg-bubble">Room broadcast: Server maintenance scheduled for 12:00 AM tonight.</div>
              <div className="msg-meta">09:15 AM • Room Announcement</div>
            </div>

            <div className="chat-msg outgoing">
              <div className="msg-bubble">Acknowledged. Thread pool will gracefully flush pending socket queues before restart.</div>
              <div className="msg-meta">09:16 AM • Sent to #general</div>
            </div>
          </>
        )}
      </div>

      {/* Input box */}
      <div className="chat-input-bar">
        <input
          type="text"
          className="chat-mock-input"
          placeholder="Type a message (full-duplex WebSocket)..."
          readOnly
          aria-label="Mock chat message input"
        />
        <button type="button" className="chat-send-btn" aria-label="Send message">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="22" x2="11" y1="2" y2="13" />
            <polygon points="22 2 15 22 11 13 2 9 22 2" />
          </svg>
        </button>
      </div>
    </div>
  );
}

