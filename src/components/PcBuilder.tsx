"use client"

import { useState, useEffect, useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { recommendPsu } from "@/ai/flows/psu-recommendation"
import type { RecommendPsuInput } from "@/ai/flows/psu-recommendation"
import { motion, AnimatePresence } from "framer-motion"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { ALL_COMPONENTS, PROCESSORS, PROCESSOR_BRANDS, CASES, GRAPHICS_CARDS, STORAGE_TYPES, REFRESH_RATES, SPEEDS } from "@/lib/pc-components"
import { Cpu, HardDrive, MemoryStick, PcCase as CaseIcon, Video, Zap, IndianRupee, Loader2, Sparkles, RefreshCw, ZapIcon } from "lucide-react"
import type { ComponentOption } from "@/lib/types"

const formSchema = z.object({
  processorBrand: z.enum(['Intel', 'Ryzen', 'Apple'], { required_error: "Please select a brand." }),
  generation: z.string({ required_error: "Please select a generation." }).min(1, "Please select a generation."),
  processor: z.string({ required_error: "Please select a processor." }).min(1, "Please select a processor."),
  ramSize: z.coerce.number().min(1, "Minimum 1GB of RAM.").max(128, "Maximum 128GB of RAM.").optional(),
  caseType: z.enum(['Mid Tower', 'Full Tower', 'Mini ITX'], { required_error: "Please select a case type." }),
  storageType: z.enum(['SSD', 'HDD'], { required_error: "Please select a storage type." }).optional(),
  graphicsCard: z.string().optional(),
  refreshRate: z.string().optional(),
  speed: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.processorBrand !== 'Apple') {
        if (!data.ramSize) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "RAM size is required.", path: ['ramSize'] });
        }
        if (!data.storageType) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Storage type is required.", path: ['storageType'] });
        }
    } else {
        if (!data.refreshRate) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Refresh rate is required.", path: ['refreshRate'] });
        }
        if (!data.speed) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Speed is required.", path: ['speed'] });
        }
    }
});

type FormValues = z.infer<typeof formSchema>;
const RAM_PRICE_PER_GB = 332;

export function PcBuilder() {
  const [totalCost, setTotalCost] = useState(0);
  const [psuRecommendation, setPsuRecommendation] = useState<string | null>(null);
  const [isPsuLoading, setIsPsuLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ramSize: 16,
      storageType: 'SSD',
      graphicsCard: "None",
      refreshRate: '60Hz',
      speed: 'Standard',
    },
  });

  const watchedValues = form.watch();

  const { processor, ramSize, caseType, storageType, graphicsCard, processorBrand, refreshRate, speed } = watchedValues;
  const selectedProcessor = useMemo(() => ALL_COMPONENTS.find(c => c.value === processor), [processor]);
  const selectedCase = useMemo(() => ALL_COMPONENTS.find(c => c.value === caseType), [caseType]);
  const selectedStorage = useMemo(() => ALL_COMPONENTS.find(c => c.value === storageType), [storageType]);
  const selectedGpu = useMemo(() => ALL_COMPONENTS.find(c => c.value === graphicsCard), [graphicsCard]);
  const ramDetails = useMemo(() => ({
      label: `${ramSize || 0}GB DDR4 RAM`,
      price: (ramSize || 0) * RAM_PRICE_PER_GB,
  }), [ramSize]);
  const selectedRefreshRate = useMemo(() => ALL_COMPONENTS.find(c => c.value === refreshRate), [refreshRate]);
  const selectedSpeed = useMemo(() => ALL_COMPONENTS.find(c => c.value === speed), [speed]);

  const isApple = processorBrand === 'Apple';

  useEffect(() => {
    let cost = 0;
    if (selectedProcessor) cost += selectedProcessor.price;
    if (selectedCase) cost += selectedCase.price;
    if (isApple) {
        if (selectedRefreshRate) cost += selectedRefreshRate.price;
        if (selectedSpeed) cost += selectedSpeed.price;
    } else {
        if (selectedStorage) cost += selectedStorage.price;
        if (selectedGpu) cost += selectedGpu.price;
        if (ramDetails) cost += ramDetails.price;
    }
    setTotalCost(cost);
  }, [selectedProcessor, selectedCase, selectedStorage, selectedGpu, ramDetails, isApple, selectedRefreshRate, selectedSpeed]);

  useEffect(() => {
    const debouncedPsuRec = setTimeout(() => {
      const parsed = formSchema.safeParse(form.getValues());
      if (parsed.success) {
        const getPsuRec = async () => {
          setIsPsuLoading(true);
          setPsuRecommendation(null);
          try {
            const aiInput: RecommendPsuInput = {
              ...parsed.data,
              ramSize: isApple ? undefined : `${parsed.data.ramSize}GB`,
              storageType: isApple ? undefined : parsed.data.storageType,
              graphicsCard: parsed.data.graphicsCard === 'None' ? undefined : parsed.data.graphicsCard,
              refreshRate: isApple ? parsed.data.refreshRate : undefined,
              speed: isApple ? parsed.data.speed : undefined,
            };
            const result = await recommendPsu(aiInput);
            setPsuRecommendation(result.wattageRecommendation);
          } catch (error) {
            console.error("Error fetching PSU recommendation:", error);
            toast({
              title: "AI Error",
              description: "Could not get PSU recommendation.",
              variant: "destructive",
            });
            setPsuRecommendation(null);
          } finally {
            setIsPsuLoading(false);
          }
        };
        getPsuRec();
      }
    }, 1000); // Debounce AI call

    return () => clearTimeout(debouncedPsuRec);
  }, [watchedValues.processor, watchedValues.ramSize, watchedValues.caseType, watchedValues.storageType, watchedValues.graphicsCard, form, toast, isApple, watchedValues.refreshRate, watchedValues.speed]);


  const selectedBrand = form.watch("processorBrand");
  const generations = useMemo(() => {
    if (!selectedBrand) return [];
    return [...new Set(PROCESSORS.filter(p => p.brand === selectedBrand).map(p => p.generation))].map(gen => ({ value: gen, label: gen }));
  }, [selectedBrand]);

  const selectedGeneration = form.watch("generation");
  const availableProcessors = useMemo(() => {
    if (!selectedBrand || !selectedGeneration) return [];
    return PROCESSORS.filter(p => p.brand === selectedBrand && p.generation === selectedGeneration);
  }, [selectedBrand, selectedGeneration]);

  useEffect(() => {
    if (selectedBrand) {
      form.reset({
        processorBrand: selectedBrand,
        generation: '',
        processor: '',
        caseType: form.getValues('caseType'),
        ...(selectedBrand === 'Apple' ? {
          refreshRate: '60Hz',
          speed: 'Standard',
        } : {
          ramSize: 16,
          storageType: 'SSD',
          graphicsCard: 'None'
        })
      });
    }
  }, [selectedBrand, form]);

  useEffect(() => {
     if (selectedGeneration) {
      form.resetField("processor", { defaultValue: '' });
     }
  }, [selectedGeneration, form]);

  const summaryItems = [
    { icon: Cpu, ...selectedProcessor },
    !isApple && { icon: MemoryStick, value: 'ram', label: ramDetails.label, price: ramDetails.price },
    !isApple && { icon: Video, ...selectedGpu },
    !isApple && { icon: HardDrive, ...selectedStorage },
    isApple && { icon: RefreshCw, ...selectedRefreshRate },
    isApple && { icon: ZapIcon, ...selectedSpeed },
    { icon: CaseIcon, ...selectedCase },
  ].filter((item): item is (ComponentOption & { icon: React.ElementType }) => !!item && (item.price > 0 || item.value === 'ram' || !!item.value));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      <Card className="lg:col-span-3 xl:col-span-3">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Configure Your Rig</CardTitle>
          <CardDescription>Select components to see a real-time price estimate.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="processorBrand"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Processor Brand</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select a brand" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PROCESSOR_BRANDS.map(brand => <SelectItem key={brand.value} value={brand.value}>{brand.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="generation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{isApple ? "Chip Version" : "Generation"}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value} disabled={!selectedBrand}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder={isApple ? "Select a chip version" : "Select a generation"} /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {generations.map(gen => <SelectItem key={gen.value} value={gen.value}>{gen.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="processor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{isApple ? "Chip" : "Processor Model"}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value} disabled={!selectedGeneration}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder={isApple ? "Select a chip" : "Select a processor"} /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableProcessors.map(proc => <SelectItem key={proc.value} value={proc.value}>{proc.label} (+₹{proc.price})</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <AnimatePresence mode="wait">
                {isApple ? (
                    <motion.div
                        key="apple-fields"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden"
                    >
                        <FormField
                            control={form.control}
                            name="refreshRate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Refresh Rate</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Select refresh rate" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {REFRESH_RATES.map(s => <SelectItem key={s.value} value={s.value}>{s.label} (+₹{s.price})</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="speed"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Speed</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger><SelectValue placeholder="Select speed" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {SPEEDS.map(s => <SelectItem key={s.value} value={s.value}>{s.label} (+₹{s.price})</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="standard-fields"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-8"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                            control={form.control}
                            name="ramSize"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>RAM Size (GB)</FormLabel>
                                <FormControl>
                                    <Input
                                    type="number"
                                    placeholder="e.g., 16"
                                    {...field}
                                    onChange={e => {
                                        const value = e.target.valueAsNumber;
                                        if (isNaN(value) || value >= 1) {
                                           field.onChange(value);
                                        } else {
                                           field.onChange(1);
                                        }
                                    }}
                                    min="1"
                                    />
                                </FormControl>
                                <FormDescription>
                                    Price: ₹{RAM_PRICE_PER_GB}/GB
                                </FormDescription>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            <FormField
                            control={form.control}
                            name="storageType"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Storage Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger><SelectValue placeholder="Select storage type" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {STORAGE_TYPES.map(s => <SelectItem key={s.value} value={s.value}>{s.label} (+₹{s.price})</SelectItem>)}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="graphicsCard"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Graphics Card</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger><SelectValue placeholder="Select a graphics card" /></SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                        {GRAPHICS_CARDS.map(gpu => <SelectItem key={gpu.value} value={gpu.value}>{gpu.label} (+₹{gpu.price})</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                              control={form.control}
                              name="caseType"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Case / Housing</FormLabel>
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                      <SelectTrigger><SelectValue placeholder="Select a case type" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                       {CASES.map(c => <SelectItem key={c.value} value={c.value}>{c.label} (+₹{c.price})</SelectItem>)}
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                        </div>
                    </motion.div>
                )}
              </AnimatePresence>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {!isApple && <div />}
                 <FormField
                  control={form.control}
                  name="caseType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Case / Housing</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger><SelectValue placeholder="Select a case type" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           {CASES.map(c => <SelectItem key={c.value} value={c.value}>{c.label} (+₹{c.price})</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2 xl:col-span-2 flex flex-col h-fit sticky top-8">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Build Summary</CardTitle>
          <CardDescription>Your custom PC configuration and cost.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
            <div className="space-y-4">
              <AnimatePresence>
                {summaryItems.map((item) => (
                   item.value && (
                    <motion.div
                      key={item.value}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="h-6 w-6 text-accent" />
                        <span className="text-sm">{item.label}</span>
                      </div>
                      <span className="text-sm font-medium">₹{item.price}</span>
                    </motion.div>
                   )
                ))}
              </AnimatePresence>
            </div>
          
            <Separator className="my-6" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Sparkles className="h-6 w-6 text-primary" />
                    <span className="text-sm font-semibold">AI PSU Recommendation</span>
                </div>
                <div className="flex items-center gap-2">
                    {isPsuLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />}
                    <AnimatePresence mode="wait">
                      <motion.span 
                        key={psuRecommendation || "loading"}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="text-sm font-bold text-primary"
                      >
                          {psuRecommendation ? `${psuRecommendation}` : `...`}
                      </motion.span>
                    </AnimatePresence>
                </div>
              </div>
            </div>

        </CardContent>
        <CardFooter className="bg-muted/30 p-6 mt-auto">
            <div className="flex items-center justify-between w-full">
                <span className="text-lg font-bold font-headline text-accent flex items-center gap-2"><IndianRupee className="h-5 w-5" />Total Cost</span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={totalCost}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="text-2xl font-bold text-right"
                  >
                    ₹{totalCost.toFixed(2)}
                  </motion.span>
                </AnimatePresence>
            </div>
        </CardFooter>
      </Card>
    </div>
  )
}
