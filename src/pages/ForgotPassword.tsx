
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const formSchema = z.object({
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
});

const ForgotPassword = () => {
  const { forgotPassword, isLoading } = useAuth();
  const [resetSent, setResetSent] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (forgotPassword) {
      forgotPassword(values.email);
      setResetSent(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-deadpool-black to-deadpool-gray py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <Card className="border-deadpool shadow-lg">
          <CardHeader className="text-center bg-deadpool rounded-t-lg">
            <CardTitle className="text-3xl font-bold text-white">
              Forgot Password
            </CardTitle>
            <CardDescription className="text-white/80">
              Enter your email to reset your password
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            {resetSent ? (
              <div className="text-center">
                <p className="mb-4">
                  Reset instructions sent! Check your email.
                </p>
                <p className="text-sm text-muted-foreground">
                  (This is a demo app, so no actual email was sent)
                </p>
                <Button
                  className="mt-6 deadpool-btn"
                  asChild
                >
                  <Link to="/login">Back to Login</Link>
                </Button>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="Enter your email"
                            {...field}
                            className="border-deadpool-gray focus:border-deadpool focus:ring-deadpool"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full deadpool-btn"
                    disabled={isLoading}
                  >
                    {isLoading ? "Processing..." : "Reset Password"}
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
          <CardFooter className="flex justify-center border-t p-4">
            <p className="text-sm text-muted-foreground">
              Remember your password?{" "}
              <Link
                to="/login"
                className="text-deadpool hover:text-deadpool-light font-semibold"
              >
                Login
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
