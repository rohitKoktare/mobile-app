-- A due lowered by a return. A new enum value must be committed before anything uses it, so it has a file of its own.
alter type public.due_kind add value 'return';
