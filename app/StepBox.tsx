import React from "react";

type StepBoxProps = {
    title: string;
    explanation: string;
    children: React.ReactNode;
    className?: string;
};

export const StepBox = ({
    title,
    explanation,
    children,
    className = "",
}: StepBoxProps) => (
    <div className={`flex flex-col h-full ${className}`}>
        <h3 className="text-2xl font-semibold mb-2">{title}</h3>
        <p className="text-base text-gray-600 dark:text-gray-400 mb-3">
            {explanation}
        </p>
        {children}
    </div>
);
