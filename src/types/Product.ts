export interface Product{
    id: string;
    title: string;
    amount: number;
    completed: boolean;
    createdAt: string;
    
}

export type FilterType = "todas" | "pendentes" | "comprados";