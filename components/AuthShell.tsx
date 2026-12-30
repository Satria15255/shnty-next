export default function AuthShell({
  image,
  children,
}: {
  image: string;
  children: React.ReactNode;
}) {
  return (
    <main className="-my-6 flex min-h-screen">
      <div className="flex w-full items-center justify-center px-4 py-10 md:w-1/2 lg:w-2/5">
        {children}
      </div>
      <div className="relative hidden flex-1 md:block">
        <img
          src={image}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </main>
  );
}
