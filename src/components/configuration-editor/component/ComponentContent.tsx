"use client";
import React from "react";
import ComponentList from "./section/ComponentList";

export default function ComponentContent() {
  return (
    <div className="h-full w-full flex flex-row gap-5">
      <div className="flex-1 h-214 w-full bg-white  overflow-hidden rounded-xl shadow-lg p-8">
        <ComponentList />
      </div>
      <div className="flex-4 h-214 w-full bg-white overflow-hidden rounded-xl shadow-lg p-8">
        Expression
      </div>
      <div className="flex-2 h-214 w-full bg-white overflow-hidden rounded-xl shadow-lg p-8">
        Param Port
      </div>
    </div>
  );
}
