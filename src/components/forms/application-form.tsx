'use client';

import { useState } from "react";
import { submitApplication } from "@/src/actions/create-application";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationSchema, ApplicationInput } from "@/src/lib/validations/application";

export default function ApplicationForm({ userEmail }: { userEmail: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
  });

  const onSubmit = async (data: ApplicationInput, event?: React.BaseSyntheticEvent) => {
    event?.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData(event?.target);
      // The Server Action handles both the file upload and database insert
      await submitApplication(formData);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-md text-sm border border-red-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
          <input {...register("full_name")} className="w-full border border-gray-300 rounded-md p-2" />
          {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
          <input type="email" value={userEmail} readOnly className="w-full border border-gray-300 rounded-md p-2 bg-gray-50 text-gray-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
          <input {...register("phone")} className="w-full border border-gray-300 rounded-md p-2" placeholder="+91 9876543210" />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">City *</label>
          <input {...register("city")} className="w-full border border-gray-300 rounded-md p-2" />
          {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
          <input {...register("state")} className="w-full border border-gray-300 rounded-md p-2" />
          {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">College/University *</label>
          <input {...register("college")} className="w-full border border-gray-300 rounded-md p-2" />
          {errors.college && <p className="text-red-500 text-xs mt-1">{errors.college.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Course & Year *</label>
          <input {...register("course")} className="w-full border border-gray-300 rounded-md p-2" placeholder="B.Tech, 3rd Year" />
          {errors.course && <p className="text-red-500 text-xs mt-1">{errors.course.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated) *</label>
          <input {...register("skills")} className="w-full border border-gray-300 rounded-md p-2" placeholder="React, Marketing, Writing" />
          {errors.skills && <p className="text-red-500 text-xs mt-1">{errors.skills.message}</p>}
        </div>
      </div>

      <div className="border-t pt-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Upload Resume (PDF/DOCX) *</label>
          <input type="file" name="resume" accept=".pdf,.doc,.docx" required className="w-full border border-gray-300 rounded-md p-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Why do you want to join NayePankh? *</label>
          <textarea {...register("motivation")} rows={4} className="w-full border border-gray-300 rounded-md p-2"></textarea>
          {errors.motivation && <p className="text-red-500 text-xs mt-1">{errors.motivation.message}</p>}
        </div>
      </div>

      <button 
        type="submit" 
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
      >
        {isSubmitting ? "Submitting Application..." : "Submit Application"}
      </button>
    </form>
  );
}