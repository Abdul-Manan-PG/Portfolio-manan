"use client";

import React from "react";
import { HiOutlineFolder, HiOutlineServer, HiOutlineCpuChip, HiOutlineChatBubbleLeftRight } from "react-icons/hi2";

export function Projects() {
  const projects = [
    {
      id: "messpro",
      title: "MessPro",
      badge: "Live in Production",
      badgeColor: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
      description:
        "MERN hostel-management platform, live with 600+ active users across 2 hostels, self-hosted on a VPS.",
      icon: HiOutlineServer,
      iconColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
      tags: ["MongoDB", "Express.js", "React", "Node.js", "Linux VPS", "Nginx"],
      metrics: "600+ Active Users • 2 Hostels",
    },
    {
      id: "fastgo",
      title: "FastGo Logistics Engine",
      badge: "High Performance",
      badgeColor: "text-accent-blue border-accent-blue/30 bg-accent-blue/10",
      description:
        "C++/Crow logistics simulation using Dijkstra routing, a custom max-heap and a hand-built hash table.",
      icon: HiOutlineCpuChip,
      iconColor: "text-accent-blue bg-accent-blue/10 border-accent-blue/30",
      tags: ["C++", "Crow", "Dijkstra Routing", "Custom Max-Heap", "Hash Table"],
      metrics: "Custom Memory & Algorithmic Optimization",
    },
    {
      id: "chat-app",
      title: "Real-Time Chat App",
      badge: "Full-Duplex",
      badgeColor: "text-accent-purple border-accent-purple/30 bg-accent-purple/10",
      description:
        "Flask and Socket.IO with private chats, rooms, and voice/video calls.",
      icon: HiOutlineChatBubbleLeftRight,
      iconColor: "text-accent-purple bg-accent-purple/10 border-accent-purple/30",
      tags: ["Flask", "Python", "Socket.IO", "WebRTC", "Voice & Video Calls"],
      metrics: "Private Rooms • Live Audio/Video Stream",
    },
  ];

  return (
    <section id="projects" className="py-28 px-6 relative z-10">
      <div className="max-w-6xl mx-auto flex flex-col items-center">
        {/* Section Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-accent-blue/30 bg-accent-blue/10 text-accent-blue text-xs font-mono mb-4 uppercase tracking-wider">
          <HiOutlineFolder className="text-sm" />
          <span>Featured Projects</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground text-center font-sans mb-14">
          Proven Software &amp; Algorithmic Systems
        </h2>

        {/* 3 Glass Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
          {projects.map((project) => {
            const Icon = project.icon;
            return (
              <div
                key={project.id}
                className="glass p-8 rounded-2xl flex flex-col justify-between group hover:-translate-y-2 hover:border-accent-purple/50 hover:shadow-[0_0_30px_rgba(139,92,246,0.25)] transition-all duration-300 relative overflow-hidden"
              >
                {/* Top decorative gradient glow on hover */}
                <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-accent-purple/20 to-accent-blue/10 rounded-full blur-[50px] group-hover:scale-150 transition-transform duration-500 pointer-events-none" />

                <div>
                  {/* Card Header: Icon & Badge */}
                  <div className="flex items-center justify-between gap-4 mb-6">
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center text-2xl ${project.iconColor} shadow-inner`}
                    >
                      <Icon />
                    </div>
                    <span
                      className={`text-xs font-mono font-medium px-3 py-1 rounded-full border ${project.badgeColor}`}
                    >
                      {project.badge}
                    </span>
                  </div>

                  {/* Project Title */}
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-accent-blue transition-colors">
                    {project.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-zinc-300 leading-relaxed font-light mb-6">
                    {project.description}
                  </p>
                </div>

                <div>
                  {/* Highlights / Metrics */}
                  <div className="text-xs font-mono text-zinc-400 mb-5 pb-4 border-b border-white/10 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-blue" />
                    <span>{project.metrics}</span>
                  </div>

                  {/* Tech Stack Pills */}
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-mono px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

