"use client";
import React from "react";
import ComponentList from "./section/ComponentList";
import ParameterPort from "./section/ParameterPort";
import ImageExpression from "./section/ImageExpression";

export default function ComponentContent() {
  return (
    <div className="h-full w-full flex flex-row gap-5">
      <div className="flex-1 h-214 w-full overflow-x-hidden rounded-xl p-2 ">
        <ComponentList />
      </div>
      <div className="flex-2 h-214 w-full overflow-x-hidden rounded-xl p-2">
        <ImageExpression />
      </div>
      <div className="flex-1 h-214 w-full overflow-x-hidden rounded-xl p-2 ">
        <ParameterPort />
      </div>
    </div>
  );
}
