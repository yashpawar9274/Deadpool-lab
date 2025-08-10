
import React from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileCode, Plus } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

export interface CodeTemplate {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
}

interface CodeTemplatesProps {
  templates: CodeTemplate[];
  onSelectTemplate: (template: CodeTemplate) => void;
}

const CodeTemplates: React.FC<CodeTemplatesProps> = ({ templates, onSelectTemplate }) => {
  const { theme } = useTheme();
  
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {templates.map((template) => (
        <Card key={template.id} className={`${theme === "dark" ? "bg-deadpool-black/70 border-deadpool/30" : "bg-white border-gray-200"} hover:shadow-lg transition-shadow duration-200`}>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center text-lg">
              <FileCode className={`h-5 w-5 mr-2 ${theme === "dark" ? "text-deadpool" : "text-deadpool-dark"}`} />
              {template.title}
            </CardTitle>
            <CardDescription className={`${theme === "dark" ? "text-gray-400" : "text-gray-600"}`}>
              {template.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-2">
            <div 
              className={`font-mono text-xs p-2 rounded ${theme === "dark" ? "bg-black/50 text-gray-300" : "bg-gray-100 text-gray-700"}`} 
              style={{maxHeight: "100px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "pre-wrap"}}
            >
              {template.code.split('\n').slice(0, 5).join('\n')}
              {template.code.split('\n').length > 5 ? '\n...' : ''}
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline" 
              size="sm"
              className="w-full border-deadpool text-deadpool hover:bg-deadpool hover:text-white"
              onClick={() => onSelectTemplate(template)}
            >
              <Plus className="h-4 w-4 mr-1" /> Use Template
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
};

export default CodeTemplates;
