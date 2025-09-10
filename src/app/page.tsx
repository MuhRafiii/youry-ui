"use client";
import { Button } from "@/components/ui/button";
import { api } from "@/services/api";
import { Plus, Trash2, Youtube } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

type Channel = {
  id: string;
  channels: { id: string; channel_url: string; channel_name: string };
};

export default function DashboardPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [channelUrl, setChannelUrl] = useState("");
  const [channelName, setChannelName] = useState("");
  const router = useRouter();

  const fetchChannels = async () => {
    try {
      const res = await api.get("/channels");
      setChannels(res.data.data);
    } catch (err: any) {
      console.error(err);
      if (err.response.status === 401) {
        router.push("/auth/login");
      }
    }
  };

  const addChannel = async () => {
    try {
      Swal.fire({
        title: "Adding channel...",
        text: "Wait a moment...",
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      await api.post("/channels/add", { channelUrl, channelName });
      setChannelUrl("");
      setChannelName("");
      fetchChannels();
      Swal.close();

      Swal.fire({
        icon: "success",
        title: "Channel added successfully",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (err: any) {
      Swal.close();
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.response.data.message,
      });
    }
  };

  const deleteChannel = async (id: string) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    })
      .then(async (result) => {
        if (result.isConfirmed) {
          Swal.fire({
            title: "Deleting channel...",
            text: "Wait a moment...",
            allowOutsideClick: false,
            didOpen: () => {
              Swal.showLoading();
            },
          });
          try {
            await api.delete(`/channels/delete/${id}`);
            fetchChannels();
            Swal.close();
            Swal.fire("Deleted!", "Channel has been deleted.", "success");
          } catch (err: any) {
            Swal.close();
            Swal.fire("Error!", "Failed to delete channel.", "error");
          }
        }
      })
      .catch((error) => {
        console.error(error);
      });
  };

  const logout = async () => {
    Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, logout!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.post("/auth/logout");
          router.push("/auth/login");
          Swal.fire("Logout!", "You have been logged out.", "success");
        } catch (err: any) {
          console.error(err);
          Swal.fire("Error!", "Failed to logout.", "error");
        }
      }
    });
  };

  useEffect(() => {
    fetchChannels();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-3xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          🎥 My Favorite Channels
        </h1>

        {/* Form */}
        <div className="bg-white shadow-md rounded-xl p-4 md:p-6 flex flex-col md:flex-row gap-3 mb-6">
          <input
            className="border border-gray-300 p-2 rounded-lg flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="Channel Name"
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
          />
          <input
            className="border border-gray-300 p-2 rounded-lg flex-1 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            placeholder="Channel URL"
            value={channelUrl}
            onChange={(e) => setChannelUrl(e.target.value)}
          />
          <Button
            onClick={addChannel}
            className="flex items-center justify-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
          >
            <Plus size={18} />
            Add
          </Button>
          <Button variant="destructive" onClick={logout} className="">
            Logout
          </Button>
        </div>

        {/* List */}
        <div className="grid gap-4">
          {channels.map((c) => (
            <div
              key={c.id}
              className="bg-white shadow-sm border border-gray-200 rounded-xl p-4 flex items-center justify-between hover:shadow-md transition"
            >
              <div className="flex items-center gap-3">
                <div className="bg-red-100 text-red-600 p-2 rounded-full">
                  <Youtube size={20} />
                </div>
                <span className="font-medium hidden sm:block">
                  {c.channels.channel_name}
                </span>
              </div>
              <div className="space-x-2">
                <a
                  href={c.channels.channel_url}
                  target="_blank"
                  className="text-sm text-indigo-600 hover:underline"
                >
                  {c.channels.channel_url}
                </a>
                <button
                  onClick={() => deleteChannel(c.channels.id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition cursor-pointer"
                  title="Delete channel"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
