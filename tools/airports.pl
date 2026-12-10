use strict; use utf8; use JSON::PP; use List::Util qw(max min); my($c,$dir,$out)=@ARGV; local $/;
open F,'<:encoding(UTF-8)','index.html'; my $h=<F>; my($la0,$lo0)=$h=~/\b$c:\[([\d.]+),([\d.]+)\]/ or die; close F;
open F,'<:raw',"$dir/$c.json" or die; my $j=JSON::PP->new->utf8->decode(<F>); my $k=cos($la0*3.14159265358979/180)*111195;
sub xy{[map{[($_->{lon}-$lo0)*$k,-($_->{lat}-$la0)*111195]}@{$_[0]}]}
sub dp{my($p,$e)=@_;my $n=@$p;return $p if $n<3;my @keep=(0)x$n;$keep[0]=$keep[-1]=1;my @st=([0,$n-1]);
 while(my $s=pop @st){my($a,$b)=@$s;my($m,$i)=(0,0);my($ax,$ay)=@{$p->[$a]};my($dx,$dy)=($p->[$b][0]-$ax,$p->[$b][1]-$ay);my $l=sqrt($dx*$dx+$dy*$dy);
  for my $q($a+1..$b-1){my($x,$y)=($p->[$q][0]-$ax,$p->[$q][1]-$ay);my $d=$l<1?sqrt($x*$x+$y*$y):abs($dx*$y-$dy*$x)/$l;($m,$i)=($d,$q) if $d>$m}
  if($m>$e){$keep[$i]=1;push @st,[$a,$i],[$i,$b]}}
 [map{$p->[$_]}grep{$keep[$_]}0..$n-1]}
sub flat{[map{map{int($_+($_<0?-.5:.5))}@$_}@{dp($_[0],$_[1]||1.2)}]}
my %o=(rw=>[],tw=>[],ps=>[],ap=>[],tm=>[],ad=>[]);my %K=(runway=>'rw',taxiway=>'tw',parking_position=>'ps',apron=>'ap',terminal=>'tm',aerodrome=>'ad');
for my $e(@{$j->{elements}}){my $t=$e->{tags};my $kk=$K{$t->{aeroway}||''} or next;my @g;
 if($e->{type} eq 'way'){@g=xy($e->{geometry})}
 elsif($e->{type} eq 'relation'){my @w=map{xy($_->{geometry})}grep{$_->{geometry}&&($_->{role}||'') ne 'inner'}@{$e->{members}};
  while(@w){my $r=shift @w;my $go=1;while($go){$go=0;for my $i(0..$#w){my $w=$w[$i];my $n=sub{abs($_[0][0]-$_[1][0])+abs($_[0][1]-$_[1][1])<1};
    if($n->($r->[-1],$w->[0])){push @$r,@$w[1..$#$w]}elsif($n->($r->[-1],$w->[-1])){my @v=reverse @$w;push @$r,@v[1..$#v]}else{next}
    splice @w,$i,1;$go=1;last}}push @g,$r}}
 for my $p(@g){next if @$p<2;my $closed=abs($p->[0][0]-$p->[-1][0])+abs($p->[0][1]-$p->[-1][1])<1;
  if($kk eq 'rw'){next if $closed;my($w)=($t->{width}||45)=~/([\d.]+)/;push @{$o{rw}},[$t->{ref}||'',0+($w||45),flat($p)]}
  elsif($kk eq 'tm'){push @{$o{tm}},[$t->{'name:ko'}||$t->{name}||'',flat($p)]}
  elsif($kk eq 'tw'||$kk eq 'ps'){push @{$o{$kk}},flat($p) unless $closed}
  else{push @{$o{$kk}},flat($p,$kk eq 'ad'?6:1.5)}}}
open O,'>:raw',"$out/$c.json"; print O JSON::PP->new->utf8->canonical->encode(\%o);
printf "%s %s\n",$c,join ' ',map{"$_=".@{$o{$_}}}sort keys %o; binmode STDOUT,':utf8'; print "  rw: ",join('; ',map{"$_->[0] w$_->[1] @{$_->[2]}"}@{$o{rw}}),"\n  tm: ",join(',',map{$_->[0]}@{$o{tm}}),"\n";
