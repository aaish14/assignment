'use client';

import { AccessReport, Repository, UserAccess } from '@/lib/github';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Search } from 'lucide-react';
import { useState, useMemo } from 'react';

interface AccessReportProps {
  report: AccessReport;
}

const permissionColors: Record<string, string> = {
  admin: 'bg-red-100 text-red-800',
  maintain: 'bg-yellow-100 text-yellow-800',
  push: 'bg-blue-100 text-blue-800',
  triage: 'bg-purple-100 text-purple-800',
  pull: 'bg-gray-100 text-gray-800',
};

export function AccessReportComponent({ report }: AccessReportProps) {
  const [repoSearch, setRepoSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  const filteredRepos = useMemo(() => {
    return report.repositories.filter((repo) =>
      repo.name.toLowerCase().includes(repoSearch.toLowerCase())
    );
  }, [report.repositories, repoSearch]);

  const filteredUsers = useMemo(() => {
    return Object.values(report.userAccessMap).filter(
      (user) =>
        user.login.toLowerCase().includes(userSearch.toLowerCase()) ||
        (user.name && user.name.toLowerCase().includes(userSearch.toLowerCase()))
    );
  }, [report.userAccessMap, userSearch]);

  return (
    <div className="w-full space-y-6">
      <Card className="border-slate-700 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-white">{report.organization}</CardTitle>
          <CardDescription className="text-slate-400">
            Organization access and collaboration report
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-700 bg-slate-800 p-4">
              <p className="text-sm text-slate-400">Total Repositories</p>
              <p className="mt-2 text-2xl font-bold text-white">{report.summary.totalRepos}</p>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-800 p-4">
              <p className="text-sm text-slate-400">Total Users</p>
              <p className="mt-2 text-2xl font-bold text-white">{report.summary.totalUsers}</p>
            </div>
            <div className="rounded-lg border border-slate-700 bg-slate-800 p-4">
              <p className="text-sm text-slate-400">Admins</p>
              <p className="mt-2 text-2xl font-bold text-white">{report.summary.usersByPermission.admin}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="repositories" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-slate-800">
          <TabsTrigger value="repositories" className="data-[state=active]:bg-slate-700 data-[state=active]:text-white">
            Repositories ({filteredRepos.length})
          </TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-slate-700 data-[state=active]:text-white">
            Users ({filteredUsers.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="repositories" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <Input
              placeholder="Search repositories..."
              value={repoSearch}
              onChange={(e) => setRepoSearch(e.target.value)}
              className="border-slate-700 bg-slate-800 text-white placeholder:text-slate-500 pl-10"
            />
          </div>

          <div className="space-y-3">
            {filteredRepos.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No repositories found</p>
            ) : (
              filteredRepos.map((repo) => (
                <Card key={repo.id} className="border-slate-700 bg-slate-900">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <a
                            href={repo.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-blue-400 hover:text-blue-300 hover:underline"
                          >
                            {repo.name}
                          </a>
                          {repo.private && (
                            <Badge variant="secondary" className="ml-2 bg-slate-700 text-slate-200">
                              Private
                            </Badge>
                          )}
                        </div>
                        <span className="text-sm text-slate-400">
                          {repo.collaborators.length} collaborators
                        </span>
                      </div>

                      {repo.description && (
                        <p className="text-sm text-slate-400">{repo.description}</p>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {repo.collaborators.map((collab, index) => (
                          <Badge
                            key={`${collab.login}-${index}`}
                            variant="outline"
                            className={permissionColors[collab.permission] || ''}
                          >
                            {collab.login} ({collab.permission})
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
            <Input
              placeholder="Search users..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="border-slate-700 bg-slate-800 text-white placeholder:text-slate-500 pl-10"
            />
          </div>

          <div className="space-y-3">
            {filteredUsers.length === 0 ? (
              <p className="text-center text-slate-500 py-8">No users found</p>
            ) : (
              filteredUsers.map((user) => (
                <Card key={user.login} className="border-slate-700 bg-slate-900">
                  <CardContent className="pt-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={user.avatar_url} alt={user.login} />
                          <AvatarFallback className="bg-slate-700 text-white">
                            {user.login.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <a
                            href={`https://github.com/${user.login}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-blue-400 hover:text-blue-300 hover:underline"
                          >
                            {user.name || user.login}
                          </a>
                          <p className="text-sm text-slate-400">@{user.login}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-sm font-medium text-white">
                          Access ({user.repositories.length} repositories)
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {user.repositories.map((repo, index) => (
                            <Badge
                              key={`${repo.name}-${index}`}
                              variant="outline"
                              className={permissionColors[repo.permission] || ''}
                            >
                              {repo.name} ({repo.permission})
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
